package edu.iris.marks;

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
public class MarkController {

  final MarkService service;

  public MarkController(MarkService service) {
    this.service = service;
  }

  @GetMapping("/marks")
  @Operation(summary = "List all marks")
  public List<Mark> list() {
    return service.list();
  }

  @GetMapping("/marks/{id}")
  @Operation(summary = "Read one mark")
  public Mark get(@Parameter(description = "Record ID") @PathVariable Long id) {
    return service.get(id);
  }

  @PostMapping("/marks")
  @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
  @Operation(summary = "Create a mark record")
  public Mark create(@Valid @RequestBody Mark item) {
    return service.save(null, item);
  }

  @PutMapping("/marks/{id}")
  @Operation(summary = "Replace a mark record")
  public Mark update(@PathVariable Long id, @Valid @RequestBody Mark item) {
    return service.save(id, item);
  }

  @DeleteMapping("/marks/{id}")
  @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
  @Operation(summary = "Remove a mark record")
  public void delete(@PathVariable Long id) {
    service.delete(id);
  }
}
