package com.shopmini.common.util;

import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;

/**
 * Làm sạch HTML mô tả sản phẩm từ Gemini AI, chỉ cho phép các thẻ semantic an toàn (FR-DESC-AI-01).
 */
public final class HtmlSanitizerUtils {

    private static final Safelist PRODUCT_DESCRIPTION_SAFELIST = new Safelist()
            .addTags("h3", "p", "ul", "li", "strong");

    private HtmlSanitizerUtils() {
    }

    public static String sanitizeProductHtml(String rawHtml) {
        if (rawHtml == null) {
            return "";
        }
        return Jsoup.clean(rawHtml, PRODUCT_DESCRIPTION_SAFELIST);
    }
}
