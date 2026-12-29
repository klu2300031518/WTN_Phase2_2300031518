package edu.iris.app;

import edu.iris.marks.Inbox;

@org.springframework.stereotype.Component
public class Listener {

  final Inbox inbox;

  Listener(Inbox inbox) {
    this.inbox = inbox;
  }

  @org.springframework.kafka.annotation.KafkaListener(
    topics = "student-events",
    groupId = "marks"
  )
  public void accept(String message) {
    inbox.receive(message);
  }
}
