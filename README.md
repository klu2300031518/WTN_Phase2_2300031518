<div align="center">

### WIPRO TALENTNEXT &nbsp;·&nbsp; PHASE 2 &nbsp;·&nbsp; 2300031518

# CampusHire | University Placement Management System

A full-stack capstone connecting students, recruiters and the Training and Placement Officer (TPO).

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-Microservices-brightgreen)
![React](https://img.shields.io/badge/React-Vite-blue)
![H2](https://img.shields.io/badge/Database-H2-lightgrey)
![JWT](https://img.shields.io/badge/Auth-JWT-black)

[Screenshots](#screens) · [Follow one placement](#follow-one-placement) · [Lab exercises](./Lab_Practice_Exercises/Lab_Practice_Exercises) · [Run locally](#run-locally)

![CampusHire front page](./Capstone_Project/screenshots/01-login.png)

_Screenshots are interface previews with made-up sample data._

</div>

## Inside the submission

| | Details |
|---|---|
| Purpose | University placement management capstone |
| Start here | [Capstone_Project](./Capstone_Project) |
| Main use case | A student applies to an eligible drive and receives a result |
| Frontend | React and Vite |
| Backend | Seven Spring Boot services with REST APIs |
| Database | H2, one file database per service |
| Security | JWT login with role-based access |

## The placement problem

Placement work is often spread across notices, spreadsheets and messages. Students are unsure whether they qualify, and the placement office has to track each result by hand. CampusHire keeps profiles, drives, eligibility rules, applications and results in one portal.

## Follow one placement

| Step | What happens |
|---|---|
| 01 · Register | A recruiter registers Demo Softworks. |
| 02 · Approve | The TPO approves the company. |
| 03 · Publish | A Software Engineer drive is created at 6.5 LPA. The TPO requires CGPA 7.0, no backlogs, CSE or IT. |
| 04 · Apply | A CSE student with CGPA 8.6 applies. The system checks eligibility. |
| 05 · Evaluate | Aptitude and technical scores and the interview slot are recorded. |
| 06 · Result | The student is selected, gets an alert, and analytics update. |

## Screens

| Create account | Student profile |
|---|---|
| ![Register](./Capstone_Project/screenshots/02-register.png) | ![Profile](./Capstone_Project/screenshots/03-profile.png) |
| **Company approval** | **Placement drives** |
| ![Companies](./Capstone_Project/screenshots/04-companies.png) | ![Drives](./Capstone_Project/screenshots/05-drives.png) |
| **Applications and results** | **Analytics dashboard** |
| ![Applications](./Capstone_Project/screenshots/06-applications.png) | ![Analytics](./Capstone_Project/screenshots/07-analytics.png) |

## Role guide

### Student

| Task | Where to look | What to check |
|---|---|---|
| Complete details | Profile | CGPA is the average of semester GPAs |
| Find openings | Drives | Package, dates and eligibility |
| Apply | Drives | A reason is shown if not eligible |
| Track progress | Applications and Alerts | Scores, interview and status |

### Recruiter

| Task | Where to look | What to check |
|---|---|---|
| Add your company | Companies | Status stays pending until approved |
| Create a drive | Drives | Role, package and deadline |
| Record results | Applications | Only your own drives are listed |

### TPO

| Task | Where to look | What to check |
|---|---|---|
| Approve companies | Companies | Pending registrations |
| Set eligibility | Drives | CGPA, backlogs, batch and branches |
| Review students | Students | Academic details |
| Monitor outcomes | Analytics | Placement rate and packages |

## Architecture

```mermaid
flowchart LR
  UI[React frontend] --> A[Auth 8081]
  UI --> S[Student 8082]
  UI --> C[Company 8083]
  UI --> P[Placement 8084]
  UI --> E[Eligibility 8085]
  UI --> AP[Application 8086]
  UI --> N[Notification 8087]
  P --> C
  E --> S
  AP --> E
  AP --> P
  AP --> N
```

## API examples

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Sign in and get a token |
| PUT | `/api/students/me` | Save student profile |
| POST | `/api/drives` | Create a drive |
| GET | `/api/eligibility/check/{driveId}` | Check eligibility |
| POST | `/api/applications/{driveId}` | Apply |
| PUT | `/api/applications/{id}` | Update results |

## Module guide

**Registration and profiles.** Students create an account and record roll number, branch, batch, phone, skills and a resume link.

**Academic details.** Students enter semester GPAs, backlogs and school marks. StudentService calculates CGPA as the average of the semester GPAs, so CGPA is never typed directly.

**Company registration.** A recruiter's company stays pending until the TPO approves it. A drive can only be created for an approved company.

**Placement drives.** A drive holds the job role, package, location, drive date and last date to apply.

**Eligibility criteria.** The TPO sets the minimum CGPA, maximum backlogs, batch and allowed branches for each drive.

**Applications and results.** Students apply once per drive. The TPO or the recruiter who owns the drive records scores, the interview slot and the status.

**Analytics.** The TPO sees student count, students placed, placement rate, highest and average package, and charts by branch, company and status.

## How eligibility is checked

When a student applies, the request is rejected with a reason if:

- the profile or semester GPAs are incomplete
- criteria have not been published for the drive
- CGPA is below the minimum
- backlogs exceed the limit
- the batch or branch does not match
- the last date has passed, or the student already applied

## Application lifecycle

```mermaid
flowchart LR
  A[APPLIED] --> B[SHORTLISTED] --> C[INTERVIEW] --> D[SELECTED]
  A --> R[REJECTED]
  B --> R
  C --> R
```

This is the usual order. The TPO or recruiter chooses the status, and the student receives an alert on each update.

## Service directory

| Service | Responsibility | Stores |
|---|---|---|
| AuthService | Registration, login, JWT | Users |
| StudentService | Profiles and CGPA | Students |
| CompanyService | Companies and approval | Companies |
| PlacementService | Placement drives | Drives |
| EligibilityService | Rules and checks | Criteria |
| ApplicationService | Applications and results | Applications |
| NotificationService | Student alerts | Notifications |

## Security

- Passwords are stored as BCrypt hashes.
- Login returns a JWT that is valid for 8 hours.
- Each service validates the token and checks the user's role.
- TPO self-registration needs an access code.

## Verification checklist

| Check | Expected result |
|---|---|
| Apply with CGPA below the minimum | Rejected with a reason |
| Apply twice to one drive | Second attempt is blocked |
| Recruiter opens Applications | Only their own drives appear |
| Mark a student SELECTED | Alert is sent and analytics update |

## Current limits and future work

There is no API gateway, service registry or resume file upload yet. H2 is used for easy local setup. MySQL, email alerts and automated tests are possible next steps.

## Run locally

**Requirements:** Java 17+, Node.js 18+, Eclipse with Maven

1. Eclipse: File → Import → Maven → Existing Maven Projects → `Capstone_Project/Backend`
2. Run all seven `*ServiceApp.java` files as Java Applications.
3. Start the frontend:

```bash
cd Capstone_Project/Frontend
npm install
npm run dev
```

4. Open http://localhost:5173

Demo TPO login: `officer@uni.edu` / `admin123`. TPO registration code: `TPO-2026`. These are for local demonstration only.

## Troubleshooting

| Problem | Fix |
|---|---|
| "Service unavailable" | Check that all seven services are running |
| Port already in use | Stop the older run in Eclipse |
| Red errors in Eclipse | Maven → Update Project |
| Wrong TPO access code | Enter `TPO-2026` exactly |
