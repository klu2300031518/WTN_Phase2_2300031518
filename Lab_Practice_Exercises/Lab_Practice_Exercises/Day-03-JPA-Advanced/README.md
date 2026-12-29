# Day 03 • JPA Advanced
 
[Working source](../Capstone-Project/backend/core/src/main/java/edu/iris/student/Student.java) · [Setup](../README.md) · [Live walkthrough](../Capstone-Project/documentation/Demo.md)

Request /students/search?page=0&size=3&sort=marks,desc and repeat with sort=studentName,asc. Add department=Design.

## What to explain

The JPQL query uses an exclusive marks threshold. Student owns an address and a set of enrollment courses. Department owns the inverse list.

[Related application screen](../Capstone-Project/documentation/screenshots/01-overview.png) · [All exercises](../LABS.md)
