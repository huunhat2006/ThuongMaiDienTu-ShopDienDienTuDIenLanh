package com.shopmini;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
class DashboardStatsServiceTest {
    private static final String PATH = "/api/v1/admin/dashboard/stats";
    @Autowired MockMvc mvc;

    @Test
    @WithMockUser(roles = "ADMIN")
    void returnsFullCalendarAndRejectsInvalidRange() throws Exception {
        for (String range : new String[]{"7d", "30d", "12m"}) {
            mvc.perform(get(PATH).param("range", range))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.trend.length()").value(Integer.parseInt(range.substring(0, range.length()-1))))
                    .andExpect(jsonPath("$.data.statuses.length()").value(7))
                    .andExpect(jsonPath("$.data.sentiments.length()").value(3));
        }
        mvc.perform(get(PATH).param("range", "1y")).andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void customerCannotAccessDashboard() throws Exception {
        mvc.perform(get(PATH)).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void missingEndpointUsesTheApiErrorEnvelope() throws Exception {
        mvc.perform(get(PATH + "/missing"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.errorCode").isNotEmpty());
    }
}
