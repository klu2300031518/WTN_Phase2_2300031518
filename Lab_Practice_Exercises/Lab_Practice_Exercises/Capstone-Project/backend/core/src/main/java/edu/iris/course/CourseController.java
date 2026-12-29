package edu.iris.course;

import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.responses.*;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.web.bind.annotation.*;

@RestController
@ApiResponses({
  @ApiResponse(responseCode = "401", description = "Sign in first"),
  @ApiResponse(responseCode = "403", description = "Role denied"),
  @ApiResponse(responseCode = "404", description = "Missing ID"),
  @ApiResponse(responseCode = "400", description = "Invalid fields"),
  @ApiResponse(responseCode = "409", description = "Duplicate"),
})
public class CourseController {

  final CourseService service;

  public CourseController(CourseService service) {
    this.service = service;
  }

  @GetMapping("/courses")
  @Operation(summary = "List all courses")
  public List<Course> list() {
    return service.list();
  }

  @GetMapping("/courses/{id}")
  @Operation(summary = "Read one course")
  public Course get(
    @Parameter(description = "Record ID") @PathVariable Long id
  ) {
    return service.get(id);
  }

  @PostMapping("/courses")
  @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
  @Operation(summary = "Create a course record")
  public Course create(@Valid @RequestBody Course item) {
    return service.save(null, item);
  }

  @PutMapping("/courses/{id}")
  @Operation(summary = "Replace a course record")
  public Course update(@PathVariable Long id, @Valid @RequestBody Course item) {
    return service.save(id, item);
  }

  @DeleteMapping("/courses/{id}")
  @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
  @Operation(summary = "Remove a course record")
  public void delete(@PathVariable Long id) {
    service.delete(id);
  }
}
