package edu.iris.auth;

import java.time.Instant;
import java.util.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;

@RestController
public class LoginController {

  private final Map<String, String> users = new HashMap<>();
  private final BCryptPasswordEncoder encoder;
  private final JwtEncoder jwt;

  LoginController(
    javax.crypto.spec.SecretKeySpec key,
    BCryptPasswordEncoder encoder
  ) {
    this.encoder = encoder;
    this.jwt = new NimbusJwtEncoder(
      new com.nimbusds.jose.jwk.source.ImmutableSecret<>(key)
    );
    for (String user : List.of("admin", "faculty", "student"))
      users.put(
        user,
        encoder.encode(
          System.getenv().getOrDefault(
            user.toUpperCase() + "_PASSWORD",
            "Iris@123"
          )
        )
      );
  }

  public record Credentials(String username, String password) {}

  @PostMapping("/auth/login")
  public Map<String, String> login(@RequestBody Credentials c) {
    if (
      !users.containsKey(c.username()) ||
      c.password() == null ||
      !encoder.matches(c.password(), users.get(c.username()))
    ) throw new org.springframework.web.server.ResponseStatusException(
      org.springframework.http.HttpStatus.UNAUTHORIZED
    );
    var now = Instant.now();
    var claims = JwtClaimsSet.builder()
      .subject(c.username())
      .issuedAt(now)
      .expiresAt(now.plusSeconds(3600))
      .claim("scope", c.username().toUpperCase())
      .build();
    var header = JwsHeader.with(MacAlgorithm.HS256).build();
    return Map.of(
      "token",
      jwt.encode(JwtEncoderParameters.from(header, claims)).getTokenValue(),
      "role",
      c.username()
    );
  }
}
