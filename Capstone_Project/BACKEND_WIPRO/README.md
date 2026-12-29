# CampusHire: University Placement Management System

Needs: Java 17+, Maven 3.8+, Node 18+. No database install (H2 files are created under backend/data).

## Run in Eclipse
1. File > Import > Maven > Existing Maven Projects, select this backend folder, keep all projects ticked, Finish.
2. Wait for dependencies to download, then select all projects > Maven > Update Project.
3. In each of the 7 service projects, open the *ServiceApp.java file > Run As > Java Application.
4. Run the frontend separately (see its README).

Officer login: officer@uni.edu / admin123. Students, recruiters and TPOs register on the sign-in page (TPO access code: TPO-2026, change it with the TPO_CODE environment variable).

## Demo flow
1. Recruiter registers a company.
2. Officer approves it, creates a drive and saves its eligibility criteria.
3. Student completes the profile and applies.
4. Officer or recruiter enters test scores, interview slot and final status.
5. Student sees results and alerts; officer sees Analytics.

## Services
Auth 8081, Student 8082, Company 8083, Placement 8084, Eligibility 8085, Application 8086, Notification 8087.
The Vite dev proxy routes /api/* to each service.

## REST APIs
POST /api/auth/register, /api/auth/login
GET|PUT /api/students/me, GET /api/students
GET|POST /api/companies, PUT /api/companies/{id}/approve
GET|POST /api/drives
GET|POST /api/eligibility, GET /api/eligibility/check/{driveId}
GET /api/applications, POST /api/applications/{driveId}, PUT /api/applications/{id}
GET|POST /api/notifications

All except /api/auth need `Authorization: Bearer <token>`.

This is a demo build: change the officer password and set JWT_SECRET before real use.
