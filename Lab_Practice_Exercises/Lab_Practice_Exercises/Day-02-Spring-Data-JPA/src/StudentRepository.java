package edu.iris.student;

import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;

public interface StudentRepository extends JpaRepository<Student, Long> {
  List<Student> findByDepartment(String department);
  List<Student> findByStudentName(String studentName);
  List<Student> findByMarksGreaterThan(int marks);
  boolean existsByEmailIgnoreCaseAndStudentIdNot(String email, Long id);

  @Query(
    "select s from Student s where (:department is null or s.department=:department) and lower(s.studentName) like lower(concat('%',:q,'%')) and s.marks>:min"
  )
  Page<Student> search(String department, String q, int min, Pageable page);
}
