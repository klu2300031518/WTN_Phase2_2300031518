# Iris Campus
### Wipro TalentNext • Full-stack practicals

One campus application with 40 guided exercises, two frontends and two Spring deployment architectures. The included preview runs without downloading dependencies.

## Open in VS Code

1. Extract the entire ZIP to a short path such as `C:\Labs`. Open the **WTN-FullStack-Practice** folder in VS Code. The root contains START.cmd, package.json and this guide.
2. Use JDK 21 and Node.js 22.12+ with npm. Check `java -version` and `node -v`. If multiple JDKs are installed, set JAVA_HOME to the JDK 21 directory. The launcher checks JAVA_HOME first.
3. Double-click **START.cmd** on Windows or run this in the root terminal.

```sh
node Capstone-Project/run.mjs
```

4. Wait for **Iris is ready**, then open [the dashboard](http://127.0.0.1:5173). Sign in with **admin** and **Iris@123**. Leave the terminal running. Use Ctrl+C or type `quit` followed by Enter to stop.
5. Try Students → Add student. Create a course and an assessment. Open the bell to see registrations. The demo starts with 12 fictional students and resets on restart.

![Dashboard](Capstone-Project/documentation/screenshots/01-overview.png)

## Choose a workflow

Run one backend mode at a time. Windows PowerShell users can run `npm.cmd` in place of `npm`. The root has no npm dependencies. Commands below start at the project root.

| Command | Result | Additional tools |
|---|---|---|
| `npm start` | Bundled React and Spring demo with H2 | None |
| `npm run mysql` | Monolith with persistent studentdb | Docker Desktop, Maven 3.9 |
| `npm run cloud` | Eureka, gateway, three services, MySQL and Kafka | Docker Desktop, Maven 3.9 |
| `npm test` | JUnit, Mockito and MockMvc | Maven 3.9 |
| `npm run build` | Test and package Java, install both client dependency trees, build both clients and refresh the preview | Maven 3.9, npm and internet |
| `npm run angular` | Angular Material on port 4200 | First install Angular dependencies |
| `npm run react` | React with Vite live reload on port 5174 | First install React dependencies |
| `npm run fundamentals` | TypeScript CLI sample | Angular dependencies |
| `npm run node` | Standalone JSON exercise on port 3000 | None |

The **cloud** mode starts empty on a fresh database. Docker must be running in Linux container mode. Allow several minutes for the first build, image downloads and discovery. Local MySQL uses 13306 and the dedicated Kafka broker uses 19092. Docker retains MySQL data between starts. Run `docker compose -f Capstone-Project/compose.yaml down` when finished. The demo inbox uses Spring events in process. Cloud uses Kafka.

### Working on the source

Keep the launcher running in one terminal. To develop either client, use another terminal for its installation and startup. Both clients route API calls through port 5173.

```sh
npm --prefix Capstone-Project/frontend/angular ci
npm run angular
```

```sh
npm --prefix Capstone-Project/frontend/react ci
npm run react
```

Angular covers the student directory, profiles, card selection and both registration forms. React contains the full course, gradebook, registration and notification flows. After source changes, stop the app and run `npm run build` to refresh the bundled demo. The preview contains compiled files. Edit the source folders and keep the preview for offline startup.

### Classroom accounts

All three start with password `Iris@123`. Admin manages all records. Faculty manages marks and reads the directory. Student has read-only access to the shared demo data. Sign out or reload to clear the in-memory token. The full demo uses fictional data and local development credentials. Keep it on localhost. Passwords can be overridden using ADMIN_PASSWORD, FACULTY_PASSWORD and STUDENT_PASSWORD. Use the same random JWT_SECRET of at least 32 bytes across services if changing the signing key. Run the supplied tests with the defaults.

### Ports and troubleshooting

- The launcher prints selected service ports. If a default backend port is occupied, the launcher adds 10000 to the backend ports as a group. The dashboard and proxy remain on 5173. For example, Eureka moves from 8761 to 18761.
- Standard ports are 8080 for monolith, 8081 for students, 8082 for courses, 8083 for marks and 8090 for gateway. Open `/swagger-ui/index.html` on the monolith or business service port. Eureka uses `/` on port 8761.
- A 503 during startup means the API or discovery registry may still be initializing. Wait for the ready message. If 5173 is already occupied, close the earlier Iris terminal first. A 401 after an hour means the JWT expired. Sign in again.
- Windows paths can become long during npm installation. Extract near the drive root. Use `mvn -v` to confirm the Java version Maven sees. No global Angular CLI or Vite installation is required.

## Submission materials

[Day-wise exercises](LABS.md) · [Architecture and data model](Capstone-Project/documentation/Architecture.md) · [Live demo and review notes](Capstone-Project/documentation/Demo.md) · [Verification](Capstone-Project/documentation/Verification.md) · [Screenshots](Capstone-Project/documentation/screenshots) · [SQL](Capstone-Project/database)

- Import both JSON collections from Capstone-Project/documentation into Postman. Run CRUD in order against the launcher. It captures IDs and a JWT and removes its test records. Discovery requires cloud mode. If ports shifted, update the collection variables to the printed ports.
- Daily folders contain focused snapshots and instructions. The deployable source lives in Capstone-Project/backend and Capstone-Project/frontend. The shared Maven core is part of the reactor, so build from the parent POM.
- This is a local submission. To publish under your own account, review the files, create an empty private GitHub repository and use VS Code Source Control → Initialize Repository → Commit → Publish Branch. Supply your own repository URL and present the live walkthrough. Do not commit personal data or real credentials.
