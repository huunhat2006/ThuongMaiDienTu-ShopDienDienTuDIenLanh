package com.shopmini.modules.admin.controller;

import com.shopmini.common.response.ApiResponse;
import com.shopmini.modules.admin.dto.AdminDashboardResponse;
import com.shopmini.modules.admin.service.AdminDashboardService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
@PreAuthorize("hasRole('ADMIN')")
public class AdminDashboardController {

    private final AdminDashboardService dashboardService;

    public AdminDashboardController(AdminDashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public ApiResponse<AdminDashboardResponse> getDashboardStats() {
        return ApiResponse.ok(dashboardService.getDashboardStats());
    }
}
