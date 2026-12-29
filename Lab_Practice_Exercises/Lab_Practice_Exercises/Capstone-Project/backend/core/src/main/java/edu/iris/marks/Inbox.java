package edu.iris.marks;

import org.springframework.web.bind.annotation.*;

@RestController
public class Inbox {

  final NotificationRepository repo;

  public Inbox(NotificationRepository repo) {
    this.repo = repo;
  }

  @GetMapping("/marks/notifications")
  public java.util.List<Notification> messages() {
    return repo.findAll();
  }

  @org.springframework.transaction.annotation.Transactional
  public void receive(String message) {
    if (!repo.existsByMessage(message)) {
      var note = new Notification();
      note.message = message;
      repo.save(note);
    }
    System.out.println(message);
  }
}
