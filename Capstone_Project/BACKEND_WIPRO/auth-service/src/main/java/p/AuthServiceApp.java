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
public class AuthServiceApp { public static void main(String[] a) { SpringApplication.run(AuthServiceApp.class, a); } }

@Entity @Table(name="users") class User { @Id @GeneratedValue public Long id; public String name; @Column(unique=true) public String email; public String password; public String role; }
interface Users extends JpaRepository<User,Long> { Optional<User> findByEmail(String email); }
@RestController @RequestMapping("/api/auth") class Api {
  final Users db; final org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder enc = new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
  Api(Users db) { this.db = db; if (db.findByEmail("officer@uni.edu").isEmpty()) save("Placement Officer","officer@uni.edu","admin123","OFFICER"); }
  User save(String n, String e, String p, String r) { var u = new User(); u.name=n; u.email=e; u.password=enc.encode(p); u.role=r; return db.save(u); }
  Map<String,Object> session(User u) { return Map.of("token", create(u.id,u.name,u.role), "name", u.name, "role", u.role); }
  @PostMapping("/register") Object register(@RequestBody Map<String,String> b) {
    var email = b.getOrDefault("email","").trim().toLowerCase(); var role = b.getOrDefault("role","STUDENT");
    if (email.isEmpty() || b.getOrDefault("name","").isBlank() || b.getOrDefault("password","").length() < 6) throw error(HttpStatus.BAD_REQUEST,"Enter name, email and a password of 6+ characters");
    if (!List.of("STUDENT","RECRUITER","OFFICER").contains(role)) throw error(HttpStatus.BAD_REQUEST,"Invalid role");
    if (role.equals("OFFICER") && !System.getenv().getOrDefault("TPO_CODE","TPO-2026").equals(b.get("code"))) throw error(HttpStatus.FORBIDDEN,"Wrong TPO access code");
    if (db.findByEmail(email).isPresent()) throw error(HttpStatus.CONFLICT,"Email already registered");
    return session(save(b.get("name"), email, b.get("password"), role));
  }
  @PostMapping("/login") Object login(@RequestBody Map<String,String> b) {
    var u = db.findByEmail(b.getOrDefault("email","").trim().toLowerCase()).filter(x -> enc.matches(b.getOrDefault("password",""), x.password));
    return session(u.orElseThrow(() -> error(HttpStatus.UNAUTHORIZED,"Wrong email or password")));
  }
}
