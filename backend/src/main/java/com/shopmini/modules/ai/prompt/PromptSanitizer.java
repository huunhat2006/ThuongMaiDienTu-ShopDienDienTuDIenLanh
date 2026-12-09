package com.shopmini.modules.ai.prompt;

import org.springframework.stereotype.Component;

import java.util.regex.Pattern;

/**
 * Làm sạch dữ liệu đầu vào người dùng để phòng chống Prompt Injection (BR-09).
 */
@Component
public class PromptSanitizer {

    private static final Pattern CONTROL_PHRASES = Pattern.compile(
            "(?i)(system:|assistant:|ignore\\s+previous\\s+instructions|<<<USER_INPUT>>>|<<<END_INPUT>>>)"
    );

    public String sanitize(String rawInput) {
        if (rawInput == null) {
            return "";
        }
        return CONTROL_PHRASES.matcher(rawInput).replaceAll("[filtered]").trim();
    }

    public String wrapUserBlock(String rawInput) {
        return "<<<USER_INPUT>>>\n" + sanitize(rawInput) + "\n<<<END_INPUT>>>";
    }
}
