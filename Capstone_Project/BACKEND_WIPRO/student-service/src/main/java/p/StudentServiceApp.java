package p;
import static p.Jwt.*;
import jakarta.persistence.*;
import jakarta.servlet.http.HttpServletRequest;
import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

@SpringBootApplication
public class StudentServiceApp { public static void main(String[] a) { SpringApplication.run(StudentServiceApp.class, a); } }

@Entity class Student { @Id public Long id; public String name, rollNo, branch, phone, skills, resumeUrl, semesterGpas; public int gradYear, backlogs; public double cgpa, tenth, twelfth; }
interface Students extends JpaRepository<Student,Long> {}
@RestController @RequestMapping("/api/students") class Api {
  final Students db; Api(Students db) { this.db = db; }
  @GetMapping("/me") Student me(HttpServletRequest r) { need(r,"STUDENT"); return db.findById(id(r)).orElseGet(() -> { var s = new Student(); s.id=id(r); s.name=name(r); return s; }); }
  @PutMapping("/me") Student update(HttpServletRequest r, @RequestBody Student s) {
    need(r,"STUDENT"); s.id=id(r); s.name=name(r); s.cgpa=0;
    if (s.semesterGpas != null && !s.semesterGpas.isBlank()) {
      try { var g = Arrays.stream(s.semesterGpas.split(",")).mapToDouble(x -> Double.parseDouble(x.trim())).toArray();
        if (Arrays.stream(g).anyMatch(x -> x < 0 || x > 10)) throw new NumberFormatException();
        s.cgpa = Math.round(Arrays.stream(g).average().orElse(0)*100)/100.0;
      } catch (NumberFormatException e) { throw error(HttpStatus.BAD_REQUEST,"Semester GPAs must be numbers from 0 to 10, separated by commas"); }
    }
    return db.save(s);
  }
  @GetMapping List<Student> all(HttpServletRequest r) { need(r,"OFFICER"); return db.findAll(); }
}
