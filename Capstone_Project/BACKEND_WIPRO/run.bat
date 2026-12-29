@echo off
cd /d %~dp0
call mvn -q clean package -DskipTests || exit /b 1
start "auth" java -jar auth-service\target\auth-service.jar
start "student" java -jar student-service\target\student-service.jar
start "company" java -jar company-service\target\company-service.jar
start "placement" java -jar placement-service\target\placement-service.jar
start "eligibility" java -jar eligibility-service\target\eligibility-service.jar
start "application" java -jar application-service\target\application-service.jar
start "notification" java -jar notification-service\target\notification-service.jar
