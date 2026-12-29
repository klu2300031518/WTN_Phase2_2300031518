# Live demonstration • 7 minutes

1. Explain how a single campus record connects registration, catalog entries and results. Open Architecture.md and trace the three service routes.
2. Start cloud mode from the project root with `node Capstone-Project/run.mjs cloud`. Wait for the ready message and service registration. The cloud schemas start empty. Sign in as admin, create a student named Mira Roy with roll IR-500, department Design, email mira@example.org, gender Female and marks 85. Create a course named Studio with four credits.
3. Add a result for Mira and Studio, then edit it. Search by roll number. Open the profile, compare the overall marks and course score. Click the bell for the registration event.
4. Show Eureka on port 8761 and Swagger on 8081/swagger-ui/index.html. Use POST /auth/login with username admin and the classroom password. Copy just the token value to Authorize. Execute GET /students, then GET /students/search with a department and sort. Show the same records through the gateway. If ports shifted, add 10000 to the backend ports.
5. Import both Postman files. Set CRUD's base to http://127.0.0.1:5173/api for either mode. Run it in order. Show the anonymous denial, student write denial, validation errors and successful updates. Discovery covers independent services. Change its base and direct URLs if the launcher shifted ports.
6. In cloud mode call GET /api/students/catalog through port 5173 with the bearer token. Type `down` in the launcher terminal. Repeat the request until the fallback is OPEN. Check GET /api/students/catalog/state after 11 seconds for HALF_OPEN. Type `up`, allow time for discovery, then retry until CLOSED. A failed probe reopens the circuit for another ten seconds. Finish by typing `quit`.
7. Show the test reports, the Angular table and student cards, then the repository history. Explain why student and course IDs cross service boundaries and how the Kafka inbox handles duplicate delivery.

## SQL and Kafka inspection

Run from Capstone-Project while cloud mode is running. The commands assume the default classroom settings. PowerShell examples follow.

```powershell
Get-Content database/02-check.sql | docker compose exec -T mysql mysql -uiris -pIrisLab123
docker compose exec kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:19092 --describe --topic student-events
docker compose exec kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:19092 --topic student-events --from-beginning --max-messages 1
```

For the MySQL monolith use database/03-monolith.sql instead. The SQL init script creates the schemas and grants when the container volume is first initialized. Hibernate creates tables from the entities on startup. To stop the classroom containers while keeping their data run `docker compose down` in Capstone-Project.

## Debugging and review notes

A Spring transactional bean can be a proxy. In testing, direct access to a repository field through a service proxy caused a NullPointerException during search. Reproduce with the paged endpoint, inspect the first application stack frame and call public service methods across the proxy boundary. ApiTest now asserts a filtered page after an update.

The student service normalizes email and checks uniqueness before saving. Two simultaneous requests can pass that check together, so the database unique index remains essential. The advice converts a constraint conflict to 409. Improve the service by using DTOs to separate API and entity changes, adding version columns for concurrent edits and returning specific conflict messages.

Suggested boundary cases include scores 0 and 100, scores -1 and 101, invalid email, blank name, repeated email with changed case, missing ID and a faculty write to the student route. Inspect the browser Network panel for the response status before debugging the form. A 503 during cloud startup usually means discovery is still converging.
