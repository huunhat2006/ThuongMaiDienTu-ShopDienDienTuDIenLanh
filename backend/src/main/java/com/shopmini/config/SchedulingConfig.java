package com.shopmini.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration
@org.springframework.context.annotation.Profile("!test")
@EnableScheduling
public class SchedulingConfig {
}
