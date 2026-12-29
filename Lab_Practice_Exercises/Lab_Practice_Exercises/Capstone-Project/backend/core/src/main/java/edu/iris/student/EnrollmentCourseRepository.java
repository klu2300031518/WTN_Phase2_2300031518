package edu.iris.student;

import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;

public interface EnrollmentCourseRepository
  extends JpaRepository<EnrollmentCourse, Long>
{
  Optional<EnrollmentCourse> findByName(String name);
}
