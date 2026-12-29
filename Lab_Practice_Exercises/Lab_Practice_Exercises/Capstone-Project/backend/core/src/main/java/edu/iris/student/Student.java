package edu.iris.student;

import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;

@Entity
public class Student {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long studentId;

  @NotBlank
  @Size(max = 100)
  public String studentName;

  @NotBlank
  @Email
  @Column(unique = true)
  public String email;

  @NotBlank
  public String department;

  @Pattern(regexp = "[A-Za-z0-9-]{2,20}")
  @Column(unique = true)
  public String rollNumber;

  public String gender;

  @NotNull
  @Min(0)
  @Max(100)
  public Integer marks;

  @Valid
  @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
  public Address address;

  @com.fasterxml.jackson.annotation.JsonIgnore
  @ManyToOne
  public Department unit;

  @ManyToMany(fetch = FetchType.EAGER)
  public Set<EnrollmentCourse> courses = new LinkedHashSet<>();
}
