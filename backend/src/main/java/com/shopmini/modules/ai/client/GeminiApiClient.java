package com.shopmini.modules.ai.client;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Component
public class GeminiApiClient {

    private static final Logger log = LoggerFactory.getLogger(GeminiApiClient.class);

    private final RestClient geminiRestClient;
    private final ObjectMapper objectMapper;
    private final String model;
    private final String apiKey;
    private final int maxRetries;

    public GeminiApiClient(
            @org.springframework.beans.factory.annotation.Qualifier("geminiRestClient") RestClient geminiRestClient,
            ObjectMapper objectMapper,
            @Value("${app.ai.gemini.model}") String model,
            @Value("${app.ai.gemini.api-key:}") String apiKey,
            @Value("${app.ai.gemini.max-retries:2}") int maxRetries
    ) {
        this.geminiRestClient = geminiRestClient;
        this.objectMapper = objectMapper;
        this.model = model;
        this.apiKey = apiKey;
        this.maxRetries = maxRetries;
    }

    public <T> T generateStructuredJson(String prompt, JsonNode responseSchema, double temperature, Class<T> targetType) {
        if (!StringUtils.hasText(apiKey)) {
            log.warn("GEMINI_API_KEY is missing; falling back to manual/graceful mode.");
            throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "Dịch vụ AI hiện chưa được cấu hình khóa API. Đã mở chế độ nhập thủ công.");
        }

        String rawText = executeWithRetry(prompt, responseSchema, temperature);
        try {
            return parse(rawText, responseSchema, targetType);
        } catch (JsonProcessingException firstError) {
            log.warn("Malformed JSON returned by Gemini API, retrying once with strict JSON reminder.");
            String reinforcedPrompt = prompt + "\n\nCHÚ Ý BẮT BUỘC: Chỉ xuất duy nhất JSON hợp lệ đúng schema, không markdown.";
            String retryText = executeWithRetry(reinforcedPrompt, responseSchema, temperature);
            try {
                return parse(retryText, responseSchema, targetType);
            } catch (JsonProcessingException secondError) {
                log.warn("Gemini response still invalid JSON after emergency retry.");
                throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "AI phản hồi sai định dạng dữ liệu, vui lòng thử lại hoặc nhập thủ công.");
            }
        }
    }

    private <T> T parse(String text, JsonNode schema, Class<T> type) throws JsonProcessingException {
        JsonNode node = objectMapper.readTree(text);
        validate(node, schema);
        return objectMapper.treeToValue(node, type);
    }

    private void validate(JsonNode value, JsonNode schema) throws JsonProcessingException {
        boolean valid = switch (schema.path("type").asText()) {
            case "OBJECT" -> value.isObject();
            case "INTEGER" -> value.isIntegralNumber() && value.canConvertToInt();
            case "STRING" -> value.isTextual() && !value.asText().isBlank();
            case "ARRAY" -> value.isArray();
            default -> false;
        };
        if (schema.has("enum")) {
            valid &= java.util.stream.StreamSupport.stream(schema.get("enum").spliterator(), false).anyMatch(value::equals);
        }
        for (JsonNode key : schema.path("required")) valid &= value.hasNonNull(key.asText());
        if (!valid) throw new com.fasterxml.jackson.core.JsonParseException(null, "Invalid AI response");
        if (value.isArray()) {
            for (JsonNode item : value) validate(item, schema.path("items"));
        } else if (value.isObject()) {
            var fields = value.fields();
            while (fields.hasNext()) {
                var field = fields.next();
                validate(field.getValue(), schema.path("properties").path(field.getKey()));
            }
        }
    }

    private String executeWithRetry(String prompt, JsonNode responseSchema, double temperature) {
        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of(
                        "parts", List.of(Map.of("text", prompt))
                )),
                "generationConfig", Map.of(
                        "responseMimeType", "application/json",
                        "responseSchema", responseSchema,
                        "temperature", temperature
                )
        );

        int attempt = 0;
        long backoffMs = 1000L;

        while (true) {
            attempt++;
            try {
                JsonNode response = geminiRestClient.post()
                        .uri("/models/{model}:generateContent", model)
                        .header("x-goog-api-key", apiKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(body)
                        .retrieve()
                        .body(JsonNode.class);

                String text = extractCandidateText(response);
                if (!StringUtils.hasText(text)) {
                    throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "AI không trả về nội dung hợp lệ.");
                }
                return text;
            } catch (HttpClientErrorException ex) {
                if (ex.getStatusCode() == HttpStatus.TOO_MANY_REQUESTS) {
                    log.warn("Gemini API rate limit (HTTP 429) on attempt {}/{}.", attempt, maxRetries + 1);
                    if (attempt <= maxRetries) {
                        sleepBackoff(backoffMs);
                        backoffMs *= 2;
                        continue;
                    }
                    throw new BusinessException(ErrorCode.AI_BUSY, "Hệ thống AI đang xử lý lưu lượng lớn, vui lòng thử lại sau hoặc nhập thủ công.", ex);
                }
                log.warn("Gemini API client error: {}", ex.getStatusCode());
                throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "Không thể kết nối dịch vụ AI.", ex);
            } catch (HttpServerErrorException | ResourceAccessException ex) {
                log.warn("Gemini API transient failure on attempt {}/{}: {}", attempt, maxRetries + 1, ex.getClass().getSimpleName());
                if (attempt > maxRetries) {
                    throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "Dịch vụ AI tạm thời gián đoạn, bạn có thể nhập nội dung thủ công.", ex);
                }
                sleepBackoff(backoffMs);
                backoffMs *= 2;
            }
        }
    }

    private String extractCandidateText(JsonNode root) {
        if (root == null) {
            return null;
        }
        return root.path("candidates")
                .path(0)
                .path("content")
                .path("parts")
                .path(0)
                .path("text")
                .asText(null);
    }

    private void sleepBackoff(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "Tiến trình gọi AI bị gián đoạn.", ie);
        }
    }
}
