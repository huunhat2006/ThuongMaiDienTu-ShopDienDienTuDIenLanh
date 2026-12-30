package com.shopmini.modules.admin.controller;

import com.shopmini.modules.admin.dto.DashboardStats;
import com.shopmini.modules.admin.service.DashboardStatsService;
import org.springframework.web.bind.annotation.RequestParam;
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

    private final DashboardStatsService statsService;

    public AdminDashboardController(AdminDashboardService dashboardService, DashboardStatsService statsService) {
        this.statsService = statsService;
        this.dashboardService = dashboardService;
    }

    @GetMapping("/stats")
    public ApiResponse<DashboardStats> stats(@RequestParam(defaultValue = "30d") String range) {
        return ApiResponse.ok(statsService.stats(range));
    }

    @GetMapping
    public ApiResponse<AdminDashboardResponse> getDashboardStats() {
        return ApiResponse.ok(dashboardService.getDashboardStats());
    }
}
