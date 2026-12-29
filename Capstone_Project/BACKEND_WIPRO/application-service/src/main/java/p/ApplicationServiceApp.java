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
public class ApplicationServiceApp { public static void main(String[] a) { SpringApplication.run(ApplicationServiceApp.class, a); } }

@Entity class Application { @Id @GeneratedValue public Long id; public Long studentId, driveId, ownerId; public String studentName, branch, companyName, title, status, interviewAt, venue; public Integer aptitude, technical; public double packageLpa; }
interface Apps extends JpaRepository<Application,Long> { boolean existsByStudentIdAndDriveId(Long s, Long d); }
@RestController @RequestMapping("/api/applications") class Api {
  final Apps db; final RestClient http = RestClient.create(); Api(Apps db) { this.db = db; }
  Map<?,?> get(String url, HttpServletRequest r) { return http.get().uri(url).header("Authorization", r.getHeader("Authorization")).retrieve().body(Map.class); }
  @GetMapping List<Application> all(HttpServletRequest r) { return db.findAll().stream().filter(a -> role(r).equals("OFFICER") || (role(r).equals("STUDENT") ? a.studentId : a.ownerId).equals(id(r))).toList(); }
  @PostMapping("/{did}") synchronized Application apply(HttpServletRequest r, @PathVariable("did") Long did) {
    need(r,"STUDENT");
    if (db.existsByStudentIdAndDriveId(id(r),did)) throw error(HttpStatus.CONFLICT,"You have already applied");
    var e = get("http://localhost:8085/api/eligibility/check/"+did, r);
    if (!Boolean.TRUE.equals(e.get("eligible"))) throw error(HttpStatus.BAD_REQUEST, "Not eligible: "+String.join(", ", ((List<?>)e.get("reasons")).stream().map(Object::toString).toList()));
    var d = get("http://localhost:8084/api/drives/"+did, r);
    var end = Objects.toString(d.get("deadline"),"");
    if (!end.isBlank() && java.time.LocalDate.parse(end).isBefore(java.time.LocalDate.now())) throw error(HttpStatus.BAD_REQUEST,"Applications are closed");
    var a = new Application(); a.studentId=id(r); a.studentName=name(r); a.branch=(String)e.get("branch"); a.driveId=did; a.status="APPLIED";
    a.ownerId=((Number)d.get("ownerId")).longValue(); a.companyName=(String)d.get("companyName"); a.title=(String)d.get("title"); a.packageLpa=((Number)d.get("packageLpa")).doubleValue();
    return db.save(a);
  }
  @PutMapping("/{aid}") Application update(HttpServletRequest r, @PathVariable("aid") Long aid, @RequestBody Application in) {
    need(r,"OFFICER","RECRUITER");
    var a = db.findById(aid).orElseThrow();
    if (role(r).equals("RECRUITER") && !a.ownerId.equals(id(r))) throw error(HttpStatus.FORBIDDEN,"Not your drive");
    if (!List.of("APPLIED","SHORTLISTED","INTERVIEW","SELECTED","REJECTED").contains(in.status)) throw error(HttpStatus.BAD_REQUEST,"Invalid status");
    a.status=in.status; a.aptitude=in.aptitude; a.technical=in.technical; a.interviewAt=in.interviewAt; a.venue=in.venue; db.save(a);
    try { http.post().uri("http://localhost:8087/api/notifications").header("Authorization", r.getHeader("Authorization")).body(Map.of("userId",a.studentId,"message",a.companyName+": your application is now "+a.status+(a.interviewAt==null||a.interviewAt.isBlank()?"":". Interview "+a.interviewAt.replace('T',' ')))).retrieve().toBodilessEntity(); }
    catch (Exception ex) { System.err.println("Notification failed: "+ex.getMessage()); }
    return a;
  }
}
