package com.sbisms.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            // Disable CSRF – stateless REST API
            .csrf(AbstractHttpConfigurer::disable)

            // ── CORS: delegate to CorsConfig (WebMvcConfigurer) ──────────
            // Calling .cors() with no customizer tells Spring Security to
            // read the CorsConfigurationSource bean / WebMvcConfigurer.
            // This is required so OPTIONS preflight requests are not blocked
            // before they reach the MVC layer.
            .cors(cors -> {})

            // ── URL access rules ─────────────────────────────────────────
            .authorizeHttpRequests(auth -> auth

                // Public – login and error page
                .requestMatchers("/", "/error", "/api/v1/auth/**").permitAll()

                // Allow product browsing without a token
                .requestMatchers(HttpMethod.GET, "/api/v1/products/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/categories/**").permitAll()

                // Owner-only endpoints
                .requestMatchers("/api/v1/users/**").hasRole("OWNER")
                .requestMatchers("/api/v1/reports/**").hasRole("OWNER")

                // Inventory operations
                .requestMatchers(HttpMethod.POST,   "/api/v1/products/**").hasAnyRole("OWNER", "INVENTORY_MANAGER")
                .requestMatchers(HttpMethod.PUT,    "/api/v1/products/**").hasAnyRole("OWNER", "INVENTORY_MANAGER")
                .requestMatchers(HttpMethod.DELETE, "/api/v1/products/**").hasRole("OWNER")
                .requestMatchers("/api/v1/stock/**").hasAnyRole("OWNER", "INVENTORY_MANAGER")
                .requestMatchers("/api/v1/purchases/**").hasAnyRole("OWNER", "INVENTORY_MANAGER")
                .requestMatchers("/api/v1/suppliers/**").hasAnyRole("OWNER", "INVENTORY_MANAGER")

                // Sales / cashier operations
                .requestMatchers("/api/v1/sales/**").hasAnyRole("OWNER", "CASHIER")
                .requestMatchers("/api/v1/returns/**").hasAnyRole("OWNER", "CASHIER")
                .requestMatchers("/api/v1/customers/**").hasAnyRole("OWNER", "CASHIER")

                // Everything else needs a valid JWT
                .anyRequest().authenticated()
            )

            // Stateless – no HTTP session
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            // JWT filter runs before the standard username/password filter
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}
