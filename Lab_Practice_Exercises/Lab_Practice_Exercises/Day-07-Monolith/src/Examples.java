package edu.iris.app;

import edu.iris.course.*;
import edu.iris.marks.*;
import edu.iris.student.*;

@org.springframework.stereotype.Component
@org.springframework.boot.autoconfigure.condition.ConditionalOnProperty(
  name = "demo.seed",
  havingValue = "true",
  matchIfMissing = true
)
public class Examples implements org.springframework.boot.CommandLineRunner {

  final StudentService students;
  final CourseService courses;
  final MarkService marks;
  final StudentRepository repo;

  Examples(
    StudentService students,
    CourseService courses,
    MarkService marks,
    StudentRepository repo
  ) {
    this.students = students;
    this.courses = courses;
    this.marks = marks;
    this.repo = repo;
  }

  public void run(String... args) {
    if (repo.count() > 0) return;
    var names =
      "Ananya Rao,Vihaan Shah,Meera Nair,Arjun Patel,Diya Singh,Kabir Das,Isha Reddy,Neil Kumar,Sara Ali,Aarav Joshi,Tara Sen,Rohan Roy".split(
        ","
      );
    var units = "Computer Science,Design,Electronics,Business".split(",");
    var titles =
      "Data Structures,Visual Systems,Digital Circuits,Microeconomics".split(
        ","
      );
    var scores = new int[] { 94, 86, 78, 91, 83, 68, 97, 74, 88, 92, 38, 85 };
    var ids = new Long[4];
    for (int i = 0; i < 4; i++) {
      Course c = new Course();
      c.name = titles[i];
      c.department = units[i];
      c.credits = 4;
      ids[i] = courses.save(null, c).id;
    }
    for (int i = 0; i < names.length; i++) {
      var s = new Student();
      s.studentName = names[i];
      s.email = names[i].replace(" ", ".") + "@example.org";
      s.rollNumber = "IR-" + (2401 + i);
      s.department = units[i % 4];
      s.marks = scores[i];
      s.gender = "Unspecified";
      var course = new EnrollmentCourse();
      course.name = titles[i % 4];
      s.courses.add(course);
      var mark = new Mark();
      mark.studentId = students.save(null, s).studentId;
      mark.courseId = ids[i % 4];
      mark.score = s.marks;
      marks.save(null, mark);
    }
  }
}
