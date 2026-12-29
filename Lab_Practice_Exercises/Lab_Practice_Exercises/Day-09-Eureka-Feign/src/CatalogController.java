package edu.iris.app;

import io.github.resilience4j.circuitbreaker.*;
import java.util.*;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "course-service")
interface Catalog {
  @GetMapping("/courses")
  List<Map<String, Object>> courses(
    @RequestHeader("Authorization") String token
  );
}

@RestController
public class CatalogController {

  final Catalog catalog;
  final CircuitBreaker breaker = CircuitBreaker.of(
    "catalog",
    CircuitBreakerConfig.custom()
      .slidingWindowSize(4)
      .minimumNumberOfCalls(2)
      .failureRateThreshold(50)
      .waitDurationInOpenState(java.time.Duration.ofSeconds(10))
      .automaticTransitionFromOpenToHalfOpenEnabled(true)
      .permittedNumberOfCallsInHalfOpenState(1)
      .build()
  );

  CatalogController(Catalog catalog) {
    this.catalog = catalog;
  }

  @GetMapping("/students/catalog/state")
  public String state() {
    return breaker.getState().name();
  }

  @GetMapping("/students/catalog")
  public Map<String, Object> courses(
    @RequestHeader("Authorization") String token
  ) {
    try {
      var items = breaker.executeSupplier(() -> catalog.courses(token));
      return Map.of("courses", items, "state", state(), "fallback", false);
    } catch (RuntimeException ex) {
      return fallback();
    }
  }

  Map<String, Object> fallback() {
    return Map.of(
      "courses",
      List.of(),
      "state",
      state(),
      "fallback",
      true,
      "message",
      "Course service temporarily unavailable"
    );
  }
}
