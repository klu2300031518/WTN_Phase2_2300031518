// Run with the Iris cloud launcher active. Never replace existing data.
const base = "http://127.0.0.1:5173/api/";
let token;
async function api(path, body) {
  const response = await fetch(base + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? {Authorization: "Bearer " + token} : {})
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw Error(path + " returned " + response.status);
  return response.json();
}
token = (await api("auth/login", {
  username: "admin", password: process.env.ADMIN_PASSWORD || "Iris@123"
})).token;
const paths = ["students", "courses", "marks", "marks/notifications"];
const lists = await Promise.all(paths.map(path => api(path)));
if (lists.some(list => !Array.isArray(list) || list.length > 0)) {
  console.log("Existing records detected. No changes made.");
  process.exit(0);
}
const courses = [];
for (const [department, name] of [
  ["Computer Science", "Data Structures"], ["Design", "Visual Systems"],
  ["Electronics", "Digital Circuits"], ["Business", "Microeconomics"]
]) {
  courses.push(await api("courses", {department, name, credits: 4}));
}
const students = [
  ["Ananya Rao",94], ["Vihaan Shah",86], ["Meera Nair",78], ["Arjun Patel",91],
  ["Diya Singh",83], ["Kabir Das",68], ["Isha Reddy",97], ["Neil Kumar",74],
  ["Sara Ali",88], ["Aarav Joshi",92], ["Tara Sen",38], ["Rohan Roy",85]
];
for (const [i, [studentName, marks]] of students.entries()) {
  const course = courses[i % courses.length];
  const {studentId} = await api("students", {
    studentName, marks, department: course.department, gender: "Unspecified",
    email: studentName.toLowerCase().replace(" ", ".") + "@example.org",
    rollNumber: "IR-" + (2401 + i), courses: [{name: course.name}]
  });
  await api("marks", {studentId, courseId: course.id, score: marks});
}
console.log("Loaded 12 students, four courses and 12 scores. Refresh the dashboard.");
