package com.shopmini;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.common.util.HmacUtils;
import com.shopmini.modules.ai.dto.ReviewSentimentAiResponse;
import com.shopmini.modules.ai.service.AiIntegrationService;
import com.shopmini.modules.cart.dto.AddCartItemRequest;
import com.shopmini.modules.cart.service.CartService;
import com.shopmini.modules.catalog.dto.AdminVariantRequest;
import com.shopmini.modules.catalog.service.AdminCatalogService;
import com.shopmini.modules.order.dto.*;
import com.shopmini.modules.order.enums.PaymentMethod;
import com.shopmini.modules.order.service.OrderService;
import com.shopmini.modules.payment.service.PaymentService;
import com.shopmini.modules.review.dto.CreateReviewRequest;
import com.shopmini.modules.review.service.ReviewService;
import com.shopmini.scheduler.OrderExpirationScheduler;
import com.shopmini.modules.user.service.UserService;
import com.shopmini.modules.user.dto.AddressRequest;
import com.shopmini.modules.user.dto.AddressResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;
import org.springframework.test.web.servlet.MockMvc;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.mock.http.client.MockClientHttpRequest;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.atomic.AtomicReference;

import static org.awaitility.Awaitility.await;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ActiveProfiles("test")
@SpringBootTest(properties = {"app.payment.vnpay.tmn-code=SHOP", "app.payment.vnpay.hash-secret=${test.key}",
        "app.payment.momo.partner-code=SHOP", "app.payment.momo.access-key=api",
        "app.payment.momo.secret-key=${test.key}", "app.payment.momo.algorithm=HmacSHA512"})
@AutoConfigureMockMvc
@Sql("/commerce.sql")
public class CommerceTest {
    @org.springframework.test.context.DynamicPropertySource
    static void keys(org.springframework.test.context.DynamicPropertyRegistry registry) {
        String secret = UUID.randomUUID().toString();
        registry.add("test.key", () -> secret);
    }

    @TestConfiguration
    static class Sandbox {
        private final RestClient.Builder builder = RestClient.builder();
        private final MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        @Bean MockRestServiceServer gateway() { return server; }

        @Bean @Primary @Qualifier("momoRestClient")
        RestClient fakeMomo() { return builder.build(); }
    }

    @Autowired MockRestServiceServer gateway;
    @Autowired JdbcTemplate db;
    @Autowired MockMvc mvc;
    @Autowired AdminCatalogService catalog;
    @Autowired UserService users;
    @Autowired OrderService orders;
    @Autowired CartService cart;
    @Autowired PaymentService payments;
    @Autowired OrderExpirationScheduler scheduler;
    @Autowired ReviewService reviews;
    @MockBean AiIntegrationService ai;
    @Value("${test.key}") String key;

    public static String jsonExtract(String json, String path) throws IOException {
        return new ObjectMapper().readTree(json).path(path.substring(2)).asText(null);
    }
    public static String unquote(String value) { return value; }

    private int number(String sql) { return db.queryForObject(sql, Integer.class); }
    private int stock() { return number("select stock_quantity from product_variants where id=1"); }
    private int used() { return number("select used_count from vouchers where id=1"); }

    private OrderResponse place(PaymentMethod method) {
        var request = new CreateOrderRequest("Hà Nội", null, List.of(new CreateOrderItemRequest(1L, 1)), "CAP", method);
        return orders.createOrder(1L, request, "127.0.0.1").order();
    }

    @Test
    void addressDefaultSurvivesRepeatedSelectionAndDeletion() {
        var a = users.createAddress(1L, new AddressRequest("An","0900000001","A",false)).get(0);
        var all = users.createAddress(1L, new AddressRequest("An","0900000002","B",true));
        var second = all.get(1);
        assertEquals(1, users.setDefaultAddress(1L,second.id()).stream().filter(AddressResponse::isDefault).count());
        assertTrue(users.deleteAddress(1L,second.id()).get(0).isDefault());
        assertEquals(a.id(),users.getAddresses(1L).get(0).id());
    }

    @Test
    void tc01SkuIsUniqueAndLinkedCatalogIsProtected() {
        var duplicate = new AdminVariantRequest(null, 1L, "sku1", "X", Map.of(), BigDecimal.TEN, BigDecimal.ONE, 1);
        assertThrows(BusinessException.class, () -> catalog.createVariant(duplicate));
        assertThrows(BusinessException.class, () -> catalog.deleteBrand(1L));
        assertThrows(BusinessException.class, () -> catalog.deleteCategory(1L));
    }

    @Test
    void tc02SpecsAndPriceMustMatchTheSameVariant() throws Exception {
        mvc.perform(get("/api/v1/categories"))
                .andExpect(status().isOk()).andExpect(jsonPath("$['data'][0].filterKeys").isArray());
        mvc.perform(get("/api/v1/products").param("minPrice","15000000").param("powerHp","2.0HP"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.items[0].variants.length()").value(1))
                .andExpect(jsonPath("$.data.items[0].variants[0].skuCode").value("SKU4"));
        mvc.perform(get("/api/v1/products").param("powerWattsRange","500-1500").param("size","1").param("page","2"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.totalElements").value(2))
                .andExpect(jsonPath("$.data.items[0].id").value(2));
        mvc.perform(get("/api/v1/products").param("powerHp","2.0HP").param("maxPrice","15000000"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.totalElements").value(0));
    }

    @Test
    @WithMockUser(roles="ADMIN")
    void tc03CodSnapshotsStockVoucherAndDashboard() throws Exception {
        cart.addItem(1L, new AddCartItemRequest(1L, 1));
        assertThrows(BusinessException.class, () -> cart.addItem(1L, new AddCartItemRequest(1L, 5)));
        OrderResponse order = place(PaymentMethod.COD);
        assertEquals("PENDING_CONFIRMATION", order.orderStatus());
        assertEquals(9500000, order.totalAmount().intValueExact());
        assertEquals(4, stock());
        assertEquals(1, used());
        assertEquals(0, number("select count(*) from cart_items"));
        db.update("update product_variants set sale_price=1, variant_name='new' where id=1");
        for (String state : List.of("CONFIRMED","SHIPPING","COMPLETED")) orders.adminUpdateOrderStatus(order.orderCode(),state);
        var snapshot = orders.getOrderDetail(1L, order.orderCode());
        assertEquals("Hà Nội", snapshot.shippingAddressSnapshot());
        assertEquals("1 HP", snapshot.items().get(0).variantNameSnapshot());
        assertEquals(10000000, snapshot.items().get(0).unitPrice().intValueExact());
        mvc.perform(get("/api/v1/admin/dashboard/stats?range=7d"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.kpis.totalRevenue").value(9500000))
                .andExpect(jsonPath("$.data.trend[6].orders").value(1))
                .andExpect(jsonPath("$.data.categories[0].revenue").value(10000000))
                .andExpect(jsonPath("$.data.categories[0].quantity").value(1));
    }

    @Test
    void tc03RollbackRestoresStockWhenVoucherIsInvalid() {
        db.update("update vouchers set used_count=usage_limit");
        assertThrows(BusinessException.class, () -> place(PaymentMethod.COD));
        assertEquals(5, stock());
        assertEquals(0, number("select count(*) from orders"));
    }

    @Test
    void changedPriceIsShownAndStaleCheckoutRollsBack() {
        cart.addItem(1L, new AddCartItemRequest(1L, 1));
        db.update("update product_variants set sale_price = 9000000 where id = 1");
        assertTrue(cart.getCart(1L).items().get(0).priceChanged());
        var item = new CreateOrderItemRequest(1L, 1, BigDecimal.valueOf(10000000));
        var request = new CreateOrderRequest("Hà Nội", null, List.of(item), null, PaymentMethod.COD);
        assertThrows(BusinessException.class, () -> orders.createOrder(1L, request, "127.0.0.1"));
        assertEquals(5, stock());
        assertEquals(1, cart.getCart(1L).items().size());
    }

    @Test
    void tc04VnpayRejectsIncorrectAmountAndLateCallback() {
        String code = place(PaymentMethod.VNPAY).orderCode();
        for (String amount : List.of("1","950000000")) {
            if ("950000000".equals(amount)) {
                db.update("update orders set created_at=DATEADD('MINUTE',-16,CURRENT_TIMESTAMP)");
            }
            String raw = "vnp_Amount=" + amount + "&vnp_ResponseCode=00&vnp_TmnCode=SHOP&vnp_TxnRef=" + code;
            var ipn = Map.of("vnp_Amount", amount, "vnp_ResponseCode", "00", "vnp_TmnCode", "SHOP",
                    "vnp_TxnRef", code, "vnp_SecureHash", HmacUtils.hmacSha512Hex(key, raw));
            assertThrows(BusinessException.class, () -> payments.handleVnpayIpn(ipn));
        }
        assertEquals(0, number("select count(*) from orders where payment_status='PAID'"));
    }

    private String online(PaymentMethod method) {
        if (method == PaymentMethod.VNPAY) return place(method).orderCode();
        gateway.reset();
        gateway.expect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(org.springframework.http.HttpMethod.POST))
                .andRespond(http -> {
                    var mapper = new ObjectMapper();
                    var payload = mapper.readTree(((MockClientHttpRequest) http).getBodyAsBytes());
                    assertEquals(9500000, payload.get("amount").intValue());
                    assertEquals("captureWallet", payload.get("requestType").asText());
                    assertEquals(128, payload.get("signature").asText().length());
                    var reply = Map.of("resultCode",0,"orderId",payload.get("orderId"),
                            "requestId",payload.get("requestId"),"payUrl","https://example.invalid/pay");
                    return org.springframework.test.web.client.response.MockRestResponseCreators
                            .withSuccess(mapper.writeValueAsString(reply), MediaType.APPLICATION_JSON).createResponse(http);
                });
        var order = place(method);
        gateway.verify();
        return order.orderCode();
    }

    @Test
    void gatewayFailureRollsBackReservation() {
        gateway.reset();
        gateway.expect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(org.springframework.http.HttpMethod.POST))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withServerError());
        assertThrows(BusinessException.class, () -> place(PaymentMethod.MOMO));
        assertEquals(0, used());
        assertEquals(5, stock());
        assertEquals(0, number("select count(*) from payment_transactions"));
    }

    @ParameterizedTest
    @EnumSource(value=PaymentMethod.class, names={"VNPAY","MOMO"})
    void tc04SignedPaymentCanOnlySettleOnce(PaymentMethod method) {
        String code = online(method);
        assertThrows(BusinessException.class, () -> orders.adminUpdateOrderStatus(code,"CONFIRMED"));
        if (method == PaymentMethod.VNPAY) {
            var signed = new TreeMap<>(Map.of("vnp_Amount","950000000","vnp_ResponseCode","00","vnp_TxnRef",code,
                    "vnp_TmnCode","SHOP","vnp_TransactionStatus","00","vnp_TransactionNo","123"));
            signed.put("vnp_SecureHash",HmacUtils.hmacSha512Hex(key, String.join("&",signed.entrySet().stream().map(Object::toString).toList())));
            payments.handleVnpayIpn(signed);
            payments.handleVnpayIpn(signed);
        } else {
            String raw = "accessKey=api&amount=9500000&extraData=&message=&orderId=" + code
                    + "&orderInfo=&orderType=&partnerCode=SHOP&payType=&requestId=req&responseTime=1&resultCode=0&transId=123";
            var signed = new HashMap<>(Map.of("amount","9500000","orderId",code,"partnerCode","SHOP",
                    "requestId","req","responseTime","1","resultCode","0","transId","123","signature",HmacUtils.hmacSha512Hex(key,raw)));
            payments.handleMomoIpn(signed);
            payments.handleMomoIpn(signed);
            signed.put("amount","1");
            assertThrows(BusinessException.class, () -> payments.handleMomoIpn(signed));
        }
        assertEquals(1, number("select count(*) from orders where order_status='CONFIRMED' and payment_status='PAID'"));
        assertEquals(1, number("select count(*) from payment_transactions where status='SUCCESS'"));
        assertEquals(4, stock());
        assertEquals(1, used());
    }

    @Test
    void tc05ExpireOnceAndReleaseVoucher() {
        online(PaymentMethod.MOMO);
        scheduler.cancelExpiredPendingPaymentOrders();
        assertEquals(4, stock());
        db.update("update orders set created_at=DATEADD('MINUTE',-16,CURRENT_TIMESTAMP)");
        scheduler.cancelExpiredPendingPaymentOrders();
        scheduler.cancelExpiredPendingPaymentOrders();
        assertEquals(1, number("select count(*) from orders where order_status='CANCELLED'"));
        assertEquals(5, stock());
        assertEquals(0, used());
    }

    @Test
    void tc07OnlyCompletedOrdersCanTriggerAsyncSummary() {
        var request = prepareThirdReview();
        var worker = new AtomicReference<String>();
        when(ai.summarizeProductReviews(anyString(),anyList())).thenAnswer(call -> {
            worker.set(Thread.currentThread().getName());
            return new ReviewSentimentAiResponse(3,new ReviewSentimentAiResponse.SentimentBreakdown(30,30,30),
                    "HỖN HỢP", List.of("Êm"),List.of("Đắt"),"Khá tốt");
        });
        reviews.createReview(1L,1L,request);
        assertThrows(BusinessException.class, () -> reviews.createReview(1L,1L,request));
        await().atMost(Duration.ofSeconds(8)).until(() -> number("select count(*) from product_review_summaries") == 1);
        assertTrue(worker.get().startsWith("ai-async-"));
        assertEquals(100, number("select positive_percent+neutral_percent+negative_percent from product_review_summaries"));
    }

    @Test
    void tc08AsyncFailureDoesNotRollBackReview() {
        var request = prepareThirdReview();
        when(ai.summarizeProductReviews(anyString(), anyList())).thenThrow(new IllegalStateException("timeout"));
        reviews.createReview(1L, 1L, request);
        verify(ai, timeout(8000)).summarizeProductReviews(anyString(), anyList());
        assertEquals(3, number("select count(*) from reviews where product_id=1"));
        assertEquals(0, number("select count(*) from product_review_summaries"));
    }

    private CreateReviewRequest prepareThirdReview() {
        var order = place(PaymentMethod.COD);
        var request = new CreateReviewRequest(order.orderCode(),null,1L,5,"Đúng mô tả");
        assertThrows(BusinessException.class, () -> reviews.createReview(1L,1L,request));
        for (String state : List.of("CONFIRMED","SHIPPING","COMPLETED")) orders.adminUpdateOrderStatus(order.orderCode(),state);
        db.update("insert into reviews(product_id,user_id,order_id,rating,comment,is_visible,created_at) values(1,2,2,4,'Rất tốt',true,CURRENT_TIMESTAMP),(1,3,3,3,'Tạm được',true,CURRENT_TIMESTAMP)");
        return request;
    }
}
