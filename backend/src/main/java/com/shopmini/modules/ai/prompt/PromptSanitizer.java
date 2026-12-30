package com.shopmini.modules.ai.prompt;

import org.springframework.stereotype.Component;

import java.util.regex.Pattern;

@Component
public class PromptSanitizer {

    private static final Pattern CONTROL_CHARS = Pattern.compile("[\\p{Cntrl}&&[^\r\n\t]]");
    private static final Pattern CONTROL_PHRASES = Pattern.compile(
            "(?i)(system\\s*:|assistant\\s*:|developer\\s*:|ignore\\s+previous\\s+instructions|<<<USER_INPUT>>>|<<<END_INPUT>>>|<<<END_USER_INPUT>>>)"
    );

    public String sanitizePromptInput(String rawInput) {
        if (rawInput == null) {
            return "";
        }
        String withoutControlChars = CONTROL_CHARS.matcher(java.text.Normalizer.normalize(rawInput, java.text.Normalizer.Form.NFKC)).replaceAll("");
        return CONTROL_PHRASES.matcher(withoutControlChars).replaceAll("[filtered]").trim();
    }

    public String sanitize(String rawInput) {
        return sanitizePromptInput(rawInput);
    }

    public String wrapUserBlock(String rawInput) {
        return "<<<USER_INPUT>>>\n" + sanitizePromptInput(rawInput) + "\n<<<END_USER_INPUT>>>";
    }
}
