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
public class EligibilityServiceApp { public static void main(String[] a) { SpringApplication.run(EligibilityServiceApp.class, a); } }

@Entity class Criteria { @Id public Long driveId; public double minCgpa; public int maxBacklogs, gradYear; public String branches; }
interface Rules extends JpaRepository<Criteria,Long> {}
@RestController @RequestMapping("/api/eligibility") class Api {
  final Rules db; Api(Rules db) { this.db = db; }
  @GetMapping List<Criteria> all() { return db.findAll(); }
  @PostMapping Criteria save(HttpServletRequest r, @RequestBody Criteria c) { need(r,"OFFICER"); return db.save(c); }
  @GetMapping("/check/{did}") Map<String,Object> check(HttpServletRequest r, @PathVariable("did") Long did) {
    need(r,"STUDENT");
    var s = RestClient.create().get().uri("http://localhost:8082/api/students/me").header("Authorization", r.getHeader("Authorization")).retrieve().body(Map.class);
    var why = new ArrayList<String>(); var c = db.findById(did).orElse(null);
    String branch = Objects.toString(s.get("branch"),"");
    double cgpa = ((Number)s.get("cgpa")).doubleValue();
    if (branch.isBlank() || cgpa == 0) why.add("Complete your profile and semester GPAs");
    if (c == null) why.add("Criteria not published yet");
    else {
      if (cgpa < c.minCgpa) why.add("CGPA below "+c.minCgpa);
      if (((Number)s.get("backlogs")).intValue() > c.maxBacklogs) why.add("Too many backlogs");
      if (c.gradYear > 0 && ((Number)s.get("gradYear")).intValue() != c.gradYear) why.add("Only "+c.gradYear+" batch");
      if (c.branches != null && !c.branches.isBlank() && Arrays.stream(c.branches.split(",")).noneMatch(b -> b.trim().equalsIgnoreCase(branch.trim()))) why.add("Branch not eligible");
    }
    return Map.of("eligible", why.isEmpty(), "reasons", why, "branch", branch);
  }
}
