package edu.iris.student;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.*;
import org.junit.jupiter.api.*;
import org.mockito.*;

@org.junit.jupiter.api.extension.ExtendWith(
  org.mockito.junit.jupiter.MockitoExtension.class
)
class StudentServiceTest {

  @Mock
  StudentRepository repo;

  @Mock
  DepartmentRepository units;

  @Mock
  EnrollmentCourseRepository courses;

  @Mock
  org.springframework.context.ApplicationEventPublisher events;

  @InjectMocks
  StudentService service;

  @Test
  void create() {
    var s = new Student();
    s.studentName = "Ira";
    s.department = "Math";
    s.marks = 90;
    s.email = "a@example.org";
    when(units.findByName("Math")).thenReturn(Optional.of(new Department()));
    when(repo.save(any())).thenReturn(s);
    assertSame(s, service.save(null, s));
    verify(events).publishEvent(any(StudentService.Registration.class));
  }

  @Test
  void retrieve() {
    var s = new Student();
    when(repo.findById(1L)).thenReturn(Optional.of(s));
    assertSame(s, service.get(1L));
  }

  @Test
  void missing() {
    assertThrows(StudentNotFoundException.class, () -> service.get(7L));
  }

  @Test
  void delete() {
    when(repo.findById(1L)).thenReturn(Optional.of(new Student()));
    service.delete(1L);
    verify(repo).deleteById(1L);
  }
}
