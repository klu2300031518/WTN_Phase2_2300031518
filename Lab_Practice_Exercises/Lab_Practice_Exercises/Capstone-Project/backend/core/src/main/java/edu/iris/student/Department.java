package edu.iris.student;

import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;

@Entity
public class Department {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @Column(unique = true)
  public String name;

  @com.fasterxml.jackson.annotation.JsonIgnore
  @OneToMany(mappedBy = "unit")
  public List<Student> students;
}
