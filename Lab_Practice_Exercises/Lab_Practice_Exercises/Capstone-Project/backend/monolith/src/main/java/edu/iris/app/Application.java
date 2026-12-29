package edu.iris.app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@EntityScan({
  "edu.iris.app",
  "edu.iris.common",
  "edu.iris.student",
  "edu.iris.course",
  "edu.iris.marks",
  "edu.iris.auth",
})
@EnableJpaRepositories({
  "edu.iris.app",
  "edu.iris.common",
  "edu.iris.student",
  "edu.iris.course",
  "edu.iris.marks",
  "edu.iris.auth",
})
@SpringBootApplication(
  scanBasePackages = {
    "edu.iris.app",
    "edu.iris.common",
    "edu.iris.student",
    "edu.iris.course",
    "edu.iris.marks",
    "edu.iris.auth",
  }
)
public class Application {

  public static void main(String[] args) {
    SpringApplication.run(Application.class, args);
  }
}
