package edu.iris.app;

import edu.iris.student.StudentService.Registration;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.transaction.event.TransactionalEventListener;

@org.springframework.stereotype.Component
public class Registrations {

  private final KafkaTemplate<String, String> kafka;

  Registrations(KafkaTemplate<String, String> kafka) {
    this.kafka = kafka;
  }

  @org.springframework.context.annotation.Bean
  org.apache.kafka.clients.admin.NewTopic topic() {
    return new org.apache.kafka.clients.admin.NewTopic(
      "student-events",
      1,
      (short) 1
    );
  }

  @TransactionalEventListener
  public void send(Registration event) {
    String id = event.studentId().toString();
    kafka.send("student-events", id, "Student #" + id + " registered");
  }
}
