package edu.iris.student;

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
public class StudentController {

  final StudentService service;

  public StudentController(StudentService service) {
    this.service = service;
  }

  @GetMapping("/departments")
  public List<Department> departments() {
    return service.departments();
  }

  @GetMapping("/students/search")
  @Operation(
    summary = "Filter by department, name fragment and exclusive lower marks bound. Sort by studentName or marks."
  )
  public Page<Student> search(
    @RequestParam(required = false) String department,
    @RequestParam(defaultValue = "") String q,
    @RequestParam(defaultValue = "-1") int min,
    @org.springdoc.core.annotations.ParameterObject Pageable page
  ) {
    return service.search(department, q, min, page);
  }

  @GetMapping("/students")
  @Operation(summary = "List all students")
  public List<Student> list() {
    return service.list();
  }

  @GetMapping("/students/{id}")
  @Operation(summary = "Read one student")
  public Student get(
    @Parameter(description = "Record ID") @PathVariable Long id
  ) {
    return service.get(id);
  }

  @PostMapping("/students")
  @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
  @Operation(summary = "Create a student record")
  public Student create(@Valid @RequestBody Student item) {
    return service.save(null, item);
  }

  @PutMapping("/students/{id}")
  @Operation(summary = "Replace a student record")
  public Student update(
    @PathVariable Long id,
    @Valid @RequestBody Student item
  ) {
    return service.save(id, item);
  }

  @DeleteMapping("/students/{id}")
  @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
  @Operation(summary = "Remove a student record")
  public void delete(@PathVariable Long id) {
    service.delete(id);
  }
}
