package com.shopmini.modules.catalog.service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

public final class ProductImageHelper {

    private record Palette(String bg1, String bg2, String accent, String label) {
    }

    private static final Map<Long, Palette> PALETTES = Map.of(
            1L, new Palette("#CCFBF1", "#F0FDFA", "#0D9488", "ĐIỀU HÒA INVERTER"),
            2L, new Palette("#E0F2FE", "#F0F9FF", "#0284C7", "TỦ LẠNH CAO CẤP"),
            3L, new Palette("#EDE9FE", "#F5F3FF", "#7C3AED", "MÁY GIẶT THÔNG MINH"),
            4L, new Palette("#E2E8F0", "#F8FAFC", "#0F172A", "SMART TV 4K HDR"),
            5L, new Palette("#FFEDD5", "#FFF7ED", "#EA580C", "ĐIỆN GIA DỤNG"),
            6L, new Palette("#DCFCE7", "#F0FDF4", "#059669", "LỌC KHÍ & LÀM MÁT")
    );

    private static final List<String> ANGLES = List.of(
            "Chính diện", "Góc nghiêng", "Chi tiết kỹ thuật", "Không gian lắp đặt"
    );

    private ProductImageHelper() {
    }

    public static List<String> buildGallery(Long categoryId, String brandName, String productName) {
        String modelCode = extractModelCode(productName);
        return java.util.stream.IntStream.range(0, ANGLES.size())
                .mapToObj(i -> buildSvgDataUrl(categoryId, brandName, modelCode, i))
                .toList();
    }

    public static String buildPrimaryImage(Long categoryId, String brandName, String productName) {
        return buildSvgDataUrl(categoryId, brandName, extractModelCode(productName), 0);
    }

    private static String extractModelCode(String productName) {
        if (productName == null || productName.isBlank()) {
            return "";
        }
        String[] parts = productName.trim().split("\\s+");
        return parts.length > 2 ? parts[2] : "";
    }

    private static String buildSvgDataUrl(Long categoryId, String brandName, String modelCode, int angleIndex) {
        Palette palette = PALETTES.getOrDefault(categoryId, PALETTES.get(1L));
        String angleLabel = ANGLES.get(angleIndex % ANGLES.size());
        String safeBrand = escapeXml((brandName == null || brandName.isBlank() ? "SHOPMINI" : brandName).toUpperCase());
        String safeSubtitle = escapeXml((modelCode.isBlank() ? "" : modelCode + " • ") + angleLabel);
        String shape = deviceShape(categoryId != null ? categoryId.intValue() : 1, palette.accent());

        String svg = """
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
                <defs>
                <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%%" stop-color="%s"/>
                <stop offset="100%%" stop-color="%s"/>
                </linearGradient>
                <linearGradient id="tvGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%%" stop-color="#0D9488"/>
                <stop offset="50%%" stop-color="#0284C7"/>
                <stop offset="100%%" stop-color="#7C3AED"/>
                </linearGradient>
                </defs>
                <rect width="400" height="400" fill="url(#bg)"/>
                <circle cx="330" cy="70" r="95" fill="#FFFFFF" opacity="0.45"/>
                <circle cx="65" cy="340" r="80" fill="#FFFFFF" opacity="0.35"/>
                <rect x="22" y="22" width="128" height="28" rx="6" fill="%s"/>
                <text x="86" y="40" font-family="sans-serif" font-size="12" font-weight="700" fill="#FFFFFF" text-anchor="middle">%s</text>
                %s
                <text x="200" y="346" font-family="sans-serif" font-size="13" font-weight="700" fill="#0F172A" text-anchor="middle">%s</text>
                <text x="200" y="368" font-family="sans-serif" font-size="11" font-weight="500" fill="#475569" text-anchor="middle">%s</text>
                </svg>
                """.formatted(palette.bg1(), palette.bg2(), palette.accent(), safeBrand, shape, palette.label(), safeSubtitle);

        String encoded = URLEncoder.encode(svg, StandardCharsets.UTF_8).replace("+", "%20");
        return "data:image/svg+xml;utf8," + encoded;
    }

    private static String deviceShape(int categoryId, String accent) {
        return switch (categoryId) {
            case 1 -> """
                    <rect x="65" y="110" width="270" height="86" rx="14" fill="#FFFFFF" stroke="%s" stroke-width="4"/>
                    <rect x="85" y="164" width="230" height="12" rx="4" fill="#CBD5E1"/>
                    <rect x="275" y="128" width="42" height="18" rx="4" fill="%s" opacity="0.16"/>
                    <text x="296" y="141" font-family="sans-serif" font-size="11" font-weight="700" fill="%s" text-anchor="middle">24°C</text>
                    """.formatted(accent, accent, accent);
            case 2 -> """
                    <rect x="125" y="65" width="150" height="235" rx="14" fill="#FFFFFF" stroke="%s" stroke-width="4"/>
                    <line x1="200" y1="65" x2="200" y2="300" stroke="#CBD5E1" stroke-width="3"/>
                    <line x1="125" y1="158" x2="275" y2="158" stroke="#CBD5E1" stroke-width="2.5"/>
                    """.formatted(accent);
            case 3 -> """
                    <rect x="108" y="75" width="184" height="220" rx="14" fill="#FFFFFF" stroke="%s" stroke-width="4"/>
                    <line x1="108" y1="118" x2="292" y2="118" stroke="#CBD5E1" stroke-width="2.5"/>
                    <circle cx="200" cy="202" r="58" fill="#F1F5F9" stroke="%s" stroke-width="5"/>
                    <circle cx="200" cy="202" r="42" fill="#E0F2FE"/>
                    """.formatted(accent, accent);
            case 4 -> """
                    <rect x="65" y="92" width="270" height="164" rx="8" fill="#0F172A" stroke="#334155" stroke-width="5"/>
                    <rect x="75" y="102" width="250" height="144" rx="4" fill="url(#tvGrad)"/>
                    <text x="200" y="178" font-family="sans-serif" font-size="22" font-weight="800" fill="#FFFFFF" text-anchor="middle">4K HDR</text>
                    """;
            case 5 -> """
                    <rect x="122" y="90" width="156" height="196" rx="28" fill="#FFFFFF" stroke="%s" stroke-width="4"/>
                    <rect x="148" y="114" width="104" height="32" rx="8" fill="#1E293B"/>
                    <text x="200" y="135" font-family="sans-serif" font-size="14" font-weight="700" fill="#FB923C" text-anchor="middle">180°C</text>
                    """.formatted(accent);
            default -> """
                    <rect x="132" y="75" width="136" height="220" rx="22" fill="#FFFFFF" stroke="%s" stroke-width="4"/>
                    <circle cx="200" cy="148" r="38" fill="#ECFDF5" stroke="%s" stroke-width="3" stroke-dasharray="6 4"/>
                    <text x="200" y="153" font-family="sans-serif" font-size="13" font-weight="700" fill="%s" text-anchor="middle">PM2.5</text>
                    """.formatted(accent, accent, accent);
        };
    }

    private static String escapeXml(String input) {
        return input.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }
}
