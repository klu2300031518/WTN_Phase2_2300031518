package edu.iris.student;

import java.util.*;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentService {

  final StudentRepository repo;
  final DepartmentRepository departments;
  final EnrollmentCourseRepository courses;
  final ApplicationEventPublisher events;

  public record Registration(Long studentId) {}

  public StudentService(
    StudentRepository repo,
    DepartmentRepository departments,
    EnrollmentCourseRepository courses,
    ApplicationEventPublisher events
  ) {
    this.repo = repo;
    this.departments = departments;
    this.courses = courses;
    this.events = events;
  }

  public Student get(Long id) {
    return repo
      .findById(id)
      .orElseThrow(() -> new StudentNotFoundException("Missing student"));
  }

  public void delete(Long id) {
    get(id);
    repo.deleteById(id);
  }

  @Transactional
  public Student save(Long id, Student s) {
    if (
      s.marks == null || s.marks < 0 || s.marks > 100
    ) throw new InvalidMarksException("Invalid score");
    if (
      repo.existsByEmailIgnoreCaseAndStudentIdNot(
        s.email,
        id == null ? -1L : id
      )
    ) throw new DuplicateStudentException("Duplicate email");
    Student target = id == null ? new Student() : get(id);
    target.studentName = s.studentName.trim();
    target.email = s.email.toLowerCase(Locale.ROOT);
    target.marks = s.marks;
    target.rollNumber = s.rollNumber;
    target.gender = s.gender;
    target.department = s.department.trim();
    target.unit = departments.findByName(target.department).orElseGet(() -> {
      Department d = new Department();
      d.name = target.department;
      return departments.save(d);
    });
    if (s.address != null) s.address.id = null;
    target.address = s.address;
    target.courses.clear();
    if (s.courses != null) for (var c : s.courses)
      if (c != null && c.name != null && !c.name.isBlank()) target.courses.add(
        courses.findByName(c.name).orElseGet(() -> {
          var entry = new EnrollmentCourse();
          entry.name = c.name;
          return courses.save(entry);
        })
      );
    var result = repo.save(target);
    if (id == null) events.publishEvent(new Registration(result.studentId));
    return result;
  }

  public java.util.List<Student> list() {
    return repo.findAll();
  }

  public List<Department> departments() {
    return departments.findAll();
  }

  public org.springframework.data.domain.Page<Student> search(
    String department,
    String q,
    int min,
    org.springframework.data.domain.Pageable page
  ) {
    return repo.search(department, q, min, page);
  }
}
