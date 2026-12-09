package com.shopmini.modules.ai.prompt;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class PromptTemplateLoader {

    private final ResourceLoader resourceLoader;
    private final ObjectMapper objectMapper;
    private final Map<String, String> templateCache = new ConcurrentHashMap<>();
    private final Map<String, JsonNode> schemaCache = new ConcurrentHashMap<>();

    public PromptTemplateLoader(ResourceLoader resourceLoader, ObjectMapper objectMapper) {
        this.resourceLoader = resourceLoader;
        this.objectMapper = objectMapper;
    }

    public String loadTemplate(String location) {
        return templateCache.computeIfAbsent(location, path -> {
            try {
                Resource resource = resourceLoader.getResource(path);
                return resource.getContentAsString(StandardCharsets.UTF_8);
            } catch (IOException ex) {
                throw new IllegalStateException("Cannot load prompt template: " + path, ex);
            }
        });
    }

    public JsonNode loadSchema(String location) {
        return schemaCache.computeIfAbsent(location, path -> {
            try {
                Resource resource = resourceLoader.getResource(path);
                return objectMapper.readTree(resource.getInputStream());
            } catch (IOException ex) {
                throw new IllegalStateException("Cannot load JSON schema: " + path, ex);
            }
        });
    }
}
