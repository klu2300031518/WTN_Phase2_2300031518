# Iris Campus • Architecture

A registrar needs one place to enroll students and connect course results to each student. Faculty record scores. Students browse the shared classroom directory. Iris uses synthetic records throughout.

## Local application

```mermaid
flowchart LR
 UI[React or Angular] -->|JSON and JWT| App
 subgraph App[Spring Boot monolith]
  Security --> Student
  Security --> Course
  Security --> Marks
  Student --> Department
  Student -->|Registration event| Inbox
  Marks --> Inbox
 end
 App --> DB[(H2 in demo or MySQL studentdb)]
```

All modules ship in one process with one persistence context. The registration listener runs in the same transaction. This version has a single startup command, straightforward debugging and one deployment lifecycle.

## Distributed application

```mermaid
flowchart TB
 R[React campus dashboard] --> Gateway
 A[Angular student dashboard] --> Gateway
 Gateway[Gateway 8090] -. resolves service names .-> E[Eureka 8761]
 Gateway -->|/api/students and /api/auth| S[Student 8081]
 Gateway -->|/api/courses| C[Course 8082]
 Gateway -->|/api/marks| M[Marks 8083]
 S -. registers .-> E
 C -. registers .-> E
 M -. registers .-> E
 S -->|OpenFeign + LoadBalancer + circuit breaker| C
 S -->|after commit| K[Kafka student-events]
 K -->|registration notification| M
 S --> D1[(registrydb)]
 C --> D2[(coursedb)]
 M --> D3[(marksdb)]
```

Each service has a separate application entry point, component scan, repository scan and MySQL schema. Shared classes live in the Maven core library. The service boundaries let the course catalog restart while student registration continues. Discovery, retries, event ordering and independent data lifetimes add operational work.

## Data model

```mermaid
erDiagram
 DEPARTMENT ||--o{ STUDENT : includes
 STUDENT ||--o| ADDRESS : has
 STUDENT }o--o{ ENROLLMENT_COURSE : studies
 STUDENT ||..o{ ASSESSMENTS : receives
 COURSE ||..o{ ASSESSMENTS : evaluates
 STUDENT {
   bigint student_id PK
   string student_name
   string email UK
   string roll_number UK
   string department
   bigint unit_id FK
   bigint address_id FK
   int marks
 }
 COURSE {
   bigint id PK
   string name UK
   string department
   int credits
 }
 ASSESSMENTS {
   bigint id PK
   bigint student_id
   bigint course_id
   int score
 }
 NOTIFICATION {
   bigint id PK
   string message UK
 }
```

Student enrollment names form a local JPA many-to-many example. Course Service owns the live catalog. Each assessment stores one unique student/course pair. Dotted links are logical IDs across services, without database foreign keys. Overall student marks are entered independently. The overview average uses assessment scores. Remove linked assessments before deleting a student or course. Direct API clients must maintain these references.

## Access and delivery

Login verifies BCrypt password hashes and issues an hour-long HS256 JWT. The client keeps it in memory, clears it on logout and asks for sign-in after a reload. All three services validate tokens. An anonymous call returns 401. A valid token with insufficient privileges returns 403. Discovery and Swagger are local development tools.

The Kafka record key is the student ID. The value is a registration message. The marks consumer group stores each unique message in its inbox. Refresh the bell after a short delay. Publishing after commit avoids announcing rolled-back inserts. A broker outage can still lose a notification. Production improvements include a transactional outbox, retries and a dead-letter topic, individually scoped student access, HTTPS, managed secrets and a dedicated identity provider. Do not use this classroom configuration for real records.
