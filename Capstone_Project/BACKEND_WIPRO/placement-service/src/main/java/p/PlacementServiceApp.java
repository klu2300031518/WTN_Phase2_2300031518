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
public class PlacementServiceApp { public static void main(String[] a) { SpringApplication.run(PlacementServiceApp.class, a); } }

@Entity class Drive { @Id @GeneratedValue public Long id; public Long companyId, ownerId; public String companyName, title, location, driveDate, deadline; public double packageLpa; }
interface Drives extends JpaRepository<Drive,Long> {}
@RestController @RequestMapping("/api/drives") class Api {
  final Drives db; Api(Drives db) { this.db = db; }
  @GetMapping List<Drive> all(HttpServletRequest r) { return db.findAll().stream().filter(d -> !role(r).equals("RECRUITER") || d.ownerId.equals(id(r))).toList(); }
  @GetMapping("/{did}") Drive one(@PathVariable("did") Long did) { return db.findById(did).orElseThrow(); }
  @PostMapping Drive add(HttpServletRequest r, @RequestBody Drive d) {
    need(r,"RECRUITER","OFFICER");
    var c = RestClient.create().get().uri("http://localhost:8083/api/companies/"+d.companyId).header("Authorization", r.getHeader("Authorization")).retrieve().body(Map.class);
    Long owner = ((Number)c.get("ownerId")).longValue();
    if (!Boolean.TRUE.equals(c.get("approved")) || (role(r).equals("RECRUITER") && !owner.equals(id(r)))) throw error(HttpStatus.BAD_REQUEST,"Choose your own approved company");
    d.id=null; d.ownerId=owner; d.companyName=(String)c.get("name"); return db.save(d);
  }
}
