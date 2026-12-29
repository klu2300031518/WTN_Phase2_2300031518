package edu.iris.marks;

import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;

@Entity
@Table(
  name = "assessments",
  uniqueConstraints = @UniqueConstraint(
    columnNames = { "student_id", "course_id" }
  )
)
public class Mark {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @NotNull
  @Positive
  public Long studentId;

  @NotNull
  @Positive
  public Long courseId;

  @NotNull
  @Min(0)
  @Max(100)
  public Integer score;
}
