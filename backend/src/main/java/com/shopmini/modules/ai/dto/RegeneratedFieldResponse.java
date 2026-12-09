package com.shopmini.modules.ai.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public record RegeneratedFieldResponse(
        @JsonProperty("field_name") String fieldName,
        @JsonProperty("text_value") String textValue,
        @JsonProperty("list_value") List<String> listValue
) {
    public RegeneratedFieldResponse withTextValue(String updatedText) {
        return new RegeneratedFieldResponse(fieldName, updatedText, listValue);
    }
}
