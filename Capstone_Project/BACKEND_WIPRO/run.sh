#!/bin/sh
cd "$(dirname "$0")"
mvn -q clean package -DskipTests || exit 1
java -jar auth-service/target/auth-service.jar &
java -jar student-service/target/student-service.jar &
java -jar company-service/target/company-service.jar &
java -jar placement-service/target/placement-service.jar &
java -jar eligibility-service/target/eligibility-service.jar &
java -jar application-service/target/application-service.jar &
java -jar notification-service/target/notification-service.jar &
trap 'kill 0' INT TERM
wait
