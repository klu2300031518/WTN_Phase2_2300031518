package edu.iris.course;

import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;

@Entity
public class Course {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @NotBlank
  @Column(unique = true)
  public String name;

  @NotBlank
  public String department;

  @NotNull
  @Min(1)
  @Max(10)
  public Integer credits;
}
