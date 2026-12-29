package edu.iris.app;

import edu.iris.marks.Inbox;

@org.springframework.stereotype.Component
public class Listener {

  final Inbox inbox;

  Listener(Inbox inbox) {
    this.inbox = inbox;
  }

  @org.springframework.context.event.EventListener
  public void accept(edu.iris.student.StudentService.Registration event) {
    inbox.receive("Student #" + event.studentId() + " registered");
  }
}
