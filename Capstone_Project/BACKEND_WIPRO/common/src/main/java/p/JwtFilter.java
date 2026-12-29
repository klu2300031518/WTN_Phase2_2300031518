package p;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtFilter extends OncePerRequestFilter {
  protected void doFilterInternal(HttpServletRequest q, HttpServletResponse s, FilterChain c) throws ServletException, IOException {
    if (!q.getRequestURI().startsWith("/api/auth/")) {
      try {
        var x = Jwt.parse(q.getHeader("Authorization").substring(7));
        q.setAttribute("uid", Long.valueOf(x.getSubject()));
        q.setAttribute("role", x.get("role"));
        q.setAttribute("name", x.get("name"));
      } catch (Exception e) { s.sendError(401, "Please sign in"); return; }
    }
    c.doFilter(q, s);
  }
}
