package edu.iris.student;

import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
  Optional<Department> findByName(String name);
}
