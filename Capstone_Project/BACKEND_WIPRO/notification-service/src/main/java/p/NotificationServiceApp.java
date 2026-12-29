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
public class NotificationServiceApp 
{ public static void main(String[] a) { SpringApplication.run(NotificationServiceApp.class, a); } }

@Entity class Note { @Id @GeneratedValue public Long id; public Long userId; public String message; public String at; }
interface Notes extends JpaRepository<Note,Long> { List<Note> findByUserIdOrderByIdDesc(Long u); }
@RestController @RequestMapping("/api/notifications") class Api {
  final Notes db; Api(Notes db) { this.db = db; }
  @GetMapping List<Note> mine(HttpServletRequest r) { return db.findByUserIdOrderByIdDesc(id(r)); }
  @PostMapping Note add(HttpServletRequest r, @RequestBody Note n) { need(r,"OFFICER","RECRUITER"); n.id=null; n.at=java.time.LocalDateTime.now().toString(); return db.save(n); }
}
