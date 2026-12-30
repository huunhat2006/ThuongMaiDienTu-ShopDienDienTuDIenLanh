package com.shopmini.modules.ai.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopmini.common.constant.ErrorCode;
import com.shopmini.common.exception.BusinessException;
import com.shopmini.common.util.HtmlSanitizerUtils;
import com.shopmini.modules.ai.client.GeminiApiClient;
import com.shopmini.modules.ai.dto.ProductDescriptionAiRequest;
import com.shopmini.modules.ai.dto.ProductDescriptionAiResponse;
import com.shopmini.modules.ai.dto.RegenerateFieldRequest;
import com.shopmini.modules.ai.dto.RegeneratedFieldResponse;
import com.shopmini.modules.ai.dto.ReviewSentimentAiResponse;
import com.shopmini.modules.ai.prompt.PromptSanitizer;
import com.shopmini.modules.ai.prompt.PromptTemplateLoader;
import com.shopmini.modules.ai.service.AiIntegrationService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
public class GeminiAiIntegrationServiceImpl implements AiIntegrationService {

    private final GeminiApiClient geminiApiClient;
    private final PromptTemplateLoader templateLoader;
    private final PromptSanitizer promptSanitizer;
    private final ObjectMapper objectMapper;
    private final double descriptionTemperature;
    private final double reviewTemperature;

    public GeminiAiIntegrationServiceImpl(
            GeminiApiClient geminiApiClient,
            PromptTemplateLoader templateLoader,
            PromptSanitizer promptSanitizer,
            ObjectMapper objectMapper,
            @Value("${app.ai.gemini.description-temperature:0.7}") double descriptionTemperature,
            @Value("${app.ai.gemini.review-temperature:0.2}") double reviewTemperature
    ) {
        this.geminiApiClient = geminiApiClient;
        this.templateLoader = templateLoader;
        this.promptSanitizer = promptSanitizer;
        this.objectMapper = objectMapper;
        this.descriptionTemperature = descriptionTemperature;
        this.reviewTemperature = reviewTemperature;
    }

    @Override
    public ProductDescriptionAiResponse generateProductDescription(ProductDescriptionAiRequest request) {
        String template = templateLoader.loadTemplate("classpath:prompts/product-description-system.txt");
        JsonNode schema = templateLoader.loadSchema("classpath:prompts/schemas/product-description-schema.json");

        String tone = StringUtils.hasText(request.toneOfVoice()) ? request.toneOfVoice() : "CHUYEN_NGHIEP";
        String category = StringUtils.hasText(request.categoryName()) ? request.categoryName() : "Điện máy";
        String keywords = StringUtils.hasText(request.keywords()) ? request.keywords() : request.productName();
        String specsRaw = serializeSpecs(request.specsJson());

        String prompt = template
                .replace("{{TONE_OF_VOICE}}", promptSanitizer.sanitizePromptInput(tone))
                .replace("{{CATEGORY_NAME}}", promptSanitizer.sanitizePromptInput(category))
                .replace("{{PRODUCT_NAME}}", promptSanitizer.sanitizePromptInput(request.productName()))
                .replace("{{KEYWORDS}}", promptSanitizer.sanitizePromptInput(keywords))
                .replace("{{SPECS_JSON}}", promptSanitizer.sanitizePromptInput(specsRaw));

        ProductDescriptionAiResponse raw = geminiApiClient.generateStructuredJson(
                prompt, schema, descriptionTemperature, ProductDescriptionAiResponse.class
        );
        return raw.withSanitizedHtml(HtmlSanitizerUtils.sanitizeProductHtml(raw.detailedDescriptionHtml()));
    }

    @Override
    public RegeneratedFieldResponse regenerateDescriptionField(RegenerateFieldRequest request) {
        if (!List.of("title_seo", "short_description", "detailed_description_html", "highlights",
                "suggested_tags", "target_audience").contains(request.targetField())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "Trường mô tả không hợp lệ");
        }
        String template = templateLoader.loadTemplate("classpath:prompts/product-description-regenerate-field.txt");
        JsonNode schema = templateLoader.loadSchema("classpath:prompts/schemas/product-description-field-schema.json");

        String tone = StringUtils.hasText(request.toneOfVoice()) ? request.toneOfVoice() : "CHUYEN_NGHIEP";
        String keywords = StringUtils.hasText(request.keywords()) ? request.keywords() : request.productName();

        String prompt = template
                .replace("{{TONE_OF_VOICE}}", promptSanitizer.sanitizePromptInput(tone))
                .replace("{{TARGET_FIELD}}", promptSanitizer.sanitizePromptInput(request.targetField()))
                .replace("{{PRODUCT_NAME}}", promptSanitizer.sanitizePromptInput(request.productName()))
                .replace("{{KEYWORDS}}", promptSanitizer.sanitizePromptInput(keywords))
                .replace("{{CURRENT_VALUE}}", promptSanitizer.sanitizePromptInput(request.currentValue()))
                .replace("{{EXTRA_INSTRUCTION}}", promptSanitizer.sanitizePromptInput(request.extraInstruction()));

        RegeneratedFieldResponse result = geminiApiClient.generateStructuredJson(
                prompt, schema, descriptionTemperature, RegeneratedFieldResponse.class
        );
        boolean listField = List.of("highlights", "suggested_tags").contains(request.targetField());
        if (!request.targetField().equals(result.fieldName()) ||
                (listField ? result.listValue() == null || result.listValue().isEmpty() : !StringUtils.hasText(result.textValue()))) {
            throw new BusinessException(ErrorCode.SERVICE_UNAVAILABLE, "AI trả sai trường. Vui lòng chỉnh sửa thủ công.");
        }
        if ("detailed_description_html".equals(result.fieldName()) && result.textValue() != null) {
            return result.withTextValue(HtmlSanitizerUtils.sanitizeProductHtml(result.textValue()));
        }
        return result;
    }

    @Override
    public ReviewSentimentAiResponse summarizeProductReviews(String productName, List<String> reviews) {
        String template = templateLoader.loadTemplate("classpath:prompts/review-sentiment-system.txt");
        JsonNode schema = templateLoader.loadSchema("classpath:prompts/schemas/review-summary-schema.json");

        String numberedReviews = IntStream.range(0, reviews.size())
                .mapToObj(i -> (i + 1) + ". " + promptSanitizer.sanitizePromptInput(reviews.get(i)))
                .collect(Collectors.joining("\n"));

        String prompt = template
                .replace("{{PRODUCT_NAME}}", promptSanitizer.sanitizePromptInput(productName))
                .replace("{{REVIEW_COUNT}}", String.valueOf(reviews.size()))
                .replace("{{REVIEWS_TEXT}}", numberedReviews);

        return geminiApiClient.generateStructuredJson(
                prompt, schema, reviewTemperature, ReviewSentimentAiResponse.class
        );
    }

    private String serializeSpecs(Object specsJson) {
        if (specsJson == null) {
            return "{}";
        }
        if (specsJson instanceof String str) {
            return str;
        }
        try {
            return objectMapper.writeValueAsString(specsJson);
        } catch (JsonProcessingException ex) {
            return String.valueOf(specsJson);
        }
    }
}
