-- Run after starting the cloud applications and adding records.
SELECT s.student_id,s.student_name,d.name,s.marks FROM registrydb.student s JOIN registrydb.department d ON d.id=s.unit_id ORDER BY s.marks DESC;
SELECT department,COUNT(*) AS students,ROUND(AVG(marks),2) AS average_marks FROM registrydb.student GROUP BY department;
SELECT s.student_name,c.name,a.score FROM marksdb.assessments a JOIN registrydb.student s ON a.student_id=s.student_id JOIN coursedb.course c ON c.id=a.course_id;
SELECT * FROM marksdb.notification ORDER BY id DESC;
SELECT * FROM registrydb.student WHERE marks NOT BETWEEN 0 AND 100;
