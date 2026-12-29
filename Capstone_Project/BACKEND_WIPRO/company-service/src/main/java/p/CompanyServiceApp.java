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
public class CompanyServiceApp { public static void main(String[] a) { SpringApplication.run(CompanyServiceApp.class, a); } }

@Entity class Company { @Id @GeneratedValue public Long id; public Long ownerId; public String name, industry, website, location; public boolean approved; }
interface Companies extends JpaRepository<Company,Long> {}
@RestController @RequestMapping("/api/companies") class Api {
  final Companies db; Api(Companies db) { this.db = db; }
  @GetMapping List<Company> all(HttpServletRequest r) { return db.findAll().stream().filter(c -> !role(r).equals("RECRUITER") || c.ownerId.equals(id(r))).toList(); }
  @GetMapping("/{cid}") Company one(@PathVariable("cid") Long cid) { return db.findById(cid).orElseThrow(); }
  @PostMapping Company add(HttpServletRequest r, @RequestBody Company c) { need(r,"RECRUITER","OFFICER"); c.id=null; c.ownerId=id(r); c.approved=role(r).equals("OFFICER"); return db.save(c); }
  @PutMapping("/{cid}/approve") Company approve(HttpServletRequest r, @PathVariable("cid") Long cid) { need(r,"OFFICER"); var c=one(cid); c.approved=true; return db.save(c); }
}
