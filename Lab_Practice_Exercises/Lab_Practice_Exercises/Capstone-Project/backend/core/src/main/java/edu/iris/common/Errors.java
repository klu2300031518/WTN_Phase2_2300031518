package edu.iris.common;

import edu.iris.student.*;
import java.util.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class Errors {

  ResponseEntity<?> error(int code, String msg) {
    return ResponseEntity.status(code).body(Map.of("message", msg));
  }

  @ExceptionHandler({
    StudentNotFoundException.class,
    NoSuchElementException.class,
  })
  ResponseEntity<?> missing() {
    return error(404, "Record not found");
  }

  @ExceptionHandler({
    DuplicateStudentException.class,
    DataIntegrityViolationException.class,
  })
  ResponseEntity<?> duplicate() {
    return error(409, "Email, roll number or unique record already exists");
  }

  @ExceptionHandler(InvalidMarksException.class)
  ResponseEntity<?> marks() {
    return error(400, "Marks must be between 0 and 100");
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<?> invalid(MethodArgumentNotValidException e) {
    var f = e.getBindingResult().getFieldError();
    return error(400, f.getField() + " " + f.getDefaultMessage());
  }
}
