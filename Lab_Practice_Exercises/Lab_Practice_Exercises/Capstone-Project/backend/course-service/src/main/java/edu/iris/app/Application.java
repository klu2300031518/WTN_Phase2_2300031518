package edu.iris.app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@EntityScan({ "edu.iris.app", "edu.iris.common", "edu.iris.course" })
@EnableJpaRepositories({ "edu.iris.app", "edu.iris.common", "edu.iris.course" })
@SpringBootApplication(
  scanBasePackages = { "edu.iris.app", "edu.iris.common", "edu.iris.course" }
)
public class Application {

  public static void main(String[] args) {
    SpringApplication.run(Application.class, args);
  }
}
