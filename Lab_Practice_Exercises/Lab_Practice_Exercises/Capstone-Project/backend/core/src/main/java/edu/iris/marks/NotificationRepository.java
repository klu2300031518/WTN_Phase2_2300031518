package edu.iris.marks;

import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;

public interface NotificationRepository
  extends JpaRepository<Notification, Long>
{
  boolean existsByMessage(String message);
}
