# Verification notes

The software was exercised locally with JDK 21, Maven 3.9, Node.js 26, Chrome, Docker, MySQL 8.4 and Kafka 3.8.1.

| Check | Observed result |
|---|---|
| Maven reactor | Core, monolith, three services, discovery server and gateway packaged successfully. |
| JUnit and Mockito | Four service tests covered creation, retrieval, missing record and deletion. |
| MockMvc | Full login and student workflow passed, including role checks, invalid marks, duplicates, address persistence, update, search and deletion. |
| Postman collection through Newman | 27 requests and 27 passing assertions against the local monolith through the launcher. |
| React with Spring | Desktop and mobile captures, login, marks validation, student registration, update and deletion passed. |
| Angular with Spring | Sign-in, student table, card view, required-field errors and reactive registration passed. |
| TypeScript | The sample printed two passes and one fail. |
| Distributed workflow | Registered a student through the gateway, added a course and score, compared direct and routed records, updated all three and deleted the temporary records. |
| MySQL | SQL returned the joined student, course and score of 84. The invalid-marks query returned no rows. |
| Kafka | The marks inbox received Student #1 registered following a student insert. |
| Discovery and resilience | OpenFeign returned the catalog. Stopping Course Service produced fallback with OPEN. The state moved to HALF_OPEN after the wait and CLOSED on successful recovery. |

The distributed check used the fallback ports. OpenAPI JSON was read on each service. The Discovery collection and manual Swagger steps are included for classroom use. The screen captures show the seeded local demo.

## Repeatable form checks

| Action | Expected |
|---|---|
| Set React overall marks to 101 and submit | Browser blocks submission. |
| Set a valid score, fill the required fields and submit | Student profile appears. |
| Submit Angular reactive form without values | Field-level validation appears. |
| Switch to the template-driven form and enter an invalid email | Correct the email before saving. |
| Use the same roll number twice | Conflict message, no second record. |
| Sign in as student | React mutation controls are hidden. Direct API writes return 403. |

## API map

All endpoints except login require a bearer token. Use the prefix /api through the preview or gateway. Direct business calls omit it.

| Path | Methods | Purpose |
|---|---|---|
| /auth/login | POST | Exchange username and password for token and role |
| /students, /courses, /marks | GET, POST | List and create |
| /students/{id}, /courses/{id}, /marks/{id} | GET, PUT, DELETE | Fetch, replace and delete |
| /students/search | GET | q, department, min, page, size and sort |
| /departments | GET | Departments created on enrollment |
| /marks/notifications | GET | Registration inbox |
| /students/catalog, /students/catalog/state | GET | Cloud-only catalog and circuit state |
