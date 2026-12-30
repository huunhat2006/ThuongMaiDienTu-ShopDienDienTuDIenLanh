package com.shopmini.modules.admin.service;

import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.modules.admin.dto.DashboardStats;
import com.shopmini.modules.admin.dto.DashboardStats.*;
import com.shopmini.modules.order.enums.OrderStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.IntStream;

@Service
@Transactional(readOnly = true)
public class DashboardStatsService {
    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private final AdminDashboardService dashboard;
    private final JdbcTemplate jdbc;

    public DashboardStatsService(AdminDashboardService dashboard, JdbcTemplate jdbc) {
        this.dashboard = dashboard;
        this.jdbc = jdbc;
    }

    public DashboardStats stats(String range) {
        int size = switch (range) {
            case "7d" -> 7;
            case "30d" -> 30;
            case "12m" -> 12;
            default -> throw new BusinessException(ErrorCode.BAD_REQUEST, "Khoảng thời gian phải là 7d, 30d hoặc 12m");
        };
        boolean monthly = range.equals("12m");
        LocalDate today = LocalDate.now(ZONE);
        LocalDate first = monthly ? today.withDayOfMonth(1).minusMonths(size - 1) : today.minusDays(size - 1);
        Timestamp start = Timestamp.from(first.atStartOfDay(ZONE).toInstant());
        Timestamp end = Timestamp.from(today.plusDays(1).atStartOfDay(ZONE).toInstant());
        Map<String, Period> periods = new LinkedHashMap<>();
        IntStream.range(0, size).mapToObj(i -> monthly ? YearMonth.from(first).plusMonths(i).toString()
                : first.plusDays(i).toString()).forEach(key -> periods.put(key, new Period(key, BigDecimal.ZERO, 0)));
        Map<OrderStatus, Long> counts = new EnumMap<>(OrderStatus.class);
        jdbc.query("""
                SELECT FLOOR((UNIX_TIMESTAMP(created_at) + ?) / 86400) AS epoch_day,
                       order_status, COUNT(*) AS n, SUM(total_amount) AS amount
                FROM orders WHERE created_at >= ? AND created_at < ?
                GROUP BY epoch_day, order_status
                """, rs -> {
            LocalDate day = LocalDate.ofEpochDay(rs.getLong("epoch_day"));
            String key = monthly ? YearMonth.from(day).toString() : day.toString();
            OrderStatus status = OrderStatus.valueOf(rs.getString("order_status"));
            long count = rs.getLong("n");
            counts.merge(status, count, Long::sum);
            Period old = periods.get(key);
            BigDecimal amount = status == OrderStatus.COMPLETED ? rs.getBigDecimal("amount") : BigDecimal.ZERO;
            periods.put(key, new Period(key, old.revenue().add(amount), old.orders() + count));
        }, ZONE.getRules().getOffset(start.toInstant()).getTotalSeconds(), start, end);

        var revenue = periods.values().stream().map(Period::revenue).reduce(BigDecimal.ZERO, BigDecimal::add);
        var statuses = Arrays.stream(OrderStatus.values()).map(s -> new Status(s, counts.getOrDefault(s, 0L))).toList();
        var current = dashboard.overview(revenue);
        return new DashboardStats(current.kpis(), current.recentPendingOrders(), current.lowStockVariants(),
                List.copyOf(periods.values()), categories(start, end), statuses, sentiments(start, end));
    }

    private List<Category> categories(Timestamp start, Timestamp end) {
        return jdbc.query("""
                SELECT c.name, COALESCE(s.revenue, 0), COALESCE(s.quantity, 0)
                FROM categories c LEFT JOIN (
                    SELECT p.category_id, SUM(i.unit_price * i.quantity) AS revenue, SUM(i.quantity) AS quantity
                    FROM orders o JOIN order_items i ON i.order_id = o.id
                    JOIN product_variants v ON v.id = i.variant_id JOIN products p ON p.id = v.product_id
                    WHERE o.order_status = 'COMPLETED' AND o.created_at >= ? AND o.created_at < ?
                    GROUP BY p.category_id
                ) s ON s.category_id = c.id
                ORDER BY c.id
                """, (rs, row) -> new Category(rs.getString(1), rs.getBigDecimal(2), rs.getLong(3)), start, end);
    }

    private List<Sentiment> sentiments(Timestamp start, Timestamp end) {
        Map<String, Long> counts = new HashMap<>();
        jdbc.query("""
                SELECT overall_sentiment, COUNT(*) FROM product_review_summaries
                WHERE last_updated_at >= ? AND last_updated_at < ? GROUP BY overall_sentiment
                """, rs -> {
            String group = switch (rs.getString(1).toUpperCase(Locale.ROOT)) {
                case "RẤT TÍCH CỰC", "TÍCH CỰC", "POSITIVE" -> "POSITIVE";
                case "TIÊU CỰC", "NEGATIVE" -> "NEGATIVE";
                default -> "NEUTRAL";
            };
            counts.merge(group, rs.getLong(2), Long::sum);
        }, start, end);
        return List.of("POSITIVE", "NEUTRAL", "NEGATIVE").stream()
                .map(s -> new Sentiment(s, counts.getOrDefault(s, 0L))).toList();
    }
}
