package p;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.HttpServletRequest;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class Jwt {
  static final javax.crypto.SecretKey KEY = Keys.hmacShaKeyFor(System.getenv().getOrDefault("JWT_SECRET", "dev-only-secret-change-me-please-0123456789").getBytes());
  public static String create(Long id, String name, String role) {
    return Jwts.builder().subject("" + id).claim("name", name).claim("role", role).expiration(new Date(System.currentTimeMillis() + 28800000)).signWith(KEY).compact();
  }
  static Claims parse(String t) { return Jwts.parser().verifyWith(KEY).build().parseSignedClaims(t).getPayload(); }
  public static Long id(HttpServletRequest r) { return (Long) r.getAttribute("uid"); }
  public static String role(HttpServletRequest r) { return (String) r.getAttribute("role"); }
  public static String name(HttpServletRequest r) { return (String) r.getAttribute("name"); }
  public static void need(HttpServletRequest r, String... roles) {
    if (!List.of(roles).contains(role(r))) throw error(HttpStatus.FORBIDDEN, "You are not allowed to do this");
  }
  public static ResponseStatusException error(HttpStatus s, String m) { return new ResponseStatusException(s, m); }
}
