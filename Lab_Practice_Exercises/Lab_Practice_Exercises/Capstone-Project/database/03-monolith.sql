USE studentdb;
SELECT student_id,student_name,department,marks FROM student ORDER BY student_name LIMIT 5;
SELECT department,AVG(marks) FROM student GROUP BY department;
SELECT s.student_name,c.name,a.score FROM assessments a JOIN student s ON a.student_id=s.student_id JOIN course c ON c.id=a.course_id;
