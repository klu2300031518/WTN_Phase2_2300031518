import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";
import {
  Routes,
  Route,
  NavLink,
  Link,
  Navigate,
  Outlet,
  useParams,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  ChartNoAxesColumn,
  FlaskConical,
  Info,
  LogOut,
  Plus,
  Search,
  ArrowRight,
  PenLine,
  Trash2,
  Bell,
  X,
  GraduationCap,
  ArrowLeft,
  ChevronRight,
} from "lucide-react";
import { Labs, withLogger } from "./Labs";
export const AuthContext = createContext(null);
const Workspace = createContext(null);
const links = [
  ["", "Overview", LayoutDashboard],
  ["students", "Students", Users],
  ["courses", "Courses", BookOpen],
  ["marks", "Gradebook", ChartNoAxesColumn],
  ["labs", "Practice lab", FlaskConical],
  ["about", "About", Info],
];
const names = { students: "student", courses: "course", marks: "assessment" };
const idOf = (kind, item) => (kind === "students" ? item.studentId : item.id);
async function request(path, token, method = "GET", data) {
  const response = await fetch("/api/" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(data),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok)
    throw Error(
      response.status === 401
        ? "Check your sign-in or sign in again."
        : result?.message ||
            "Request failed (" + response.status + "). Check the API server.",
    );
  return result;
}
function Brand() {
  return (
    <div className="brand">
      <GraduationCap size={35} />
      iris<span>Campus</span>
    </div>
  );
}
function Login() {
  const { setUser } = useContext(AuthContext),
    [error, set] = useState(""),
    [busy, wait] = useState(false);
  async function submit(e) {
    e.preventDefault();
    wait(true);
    try {
      setUser(
        await request(
          "auth/login",
          null,
          "POST",
          Object.fromEntries(new FormData(e.target)),
        ),
      );
    } catch (err) {
      set(err.message);
    } finally {
      wait(false);
    }
  }
  return (
    <main className="login">
      <section>
        <Brand />
        <h1>Welcome back.</h1>
        <p>Sign in to your campus workspace.</p>
        <form onSubmit={submit}>
          <label>
            Username
            <input
              name="username"
              autoComplete="username"
              defaultValue="admin"
              required
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button disabled={busy}>
            {busy ? "Connecting…" : "Sign in"}
            <ArrowRight />
          </button>
        </form>
        <p role="alert">{error}</p>
        <small>
          Classroom accounts · admin, faculty, student
          <br />
          Default password · Iris@123
        </small>
      </section>
      <div className="scene" />
    </main>
  );
}
function Header() {
  const { user, setUser } = useContext(AuthContext);
  return (
    <aside>
      <Brand />
      <nav>
        {links.map(([path, text, Icon]) => (
          <NavLink end={!path} key={path} to={"/" + path}>
            <Icon />
            {text}
          </NavLink>
        ))}
      </nav>
      <button className="logout" onClick={() => setUser(null)}>
        <LogOut /> Sign out · {user.role}
      </button>
    </aside>
  );
}
function Footer() {
  return <footer>Iris Campus · Student management system</footer>;
}
function Welcome({ students }) {
  return (
    <div className="hero">
      <small>ACADEMIC OVERVIEW</small>
      <h1>Campus at a glance</h1>
      <p>
        {students.length} students across{" "}
        {new Set(students.map((s) => s.department)).size} departments
      </p>
    </div>
  );
}
function Home() {
  const { students, courses, marks } = useContext(Workspace);
  const stats = [
    [Users, "Students", students.length, "students"],
    [BookOpen, "Courses", courses.length, "courses"],
    [
      ChartNoAxesColumn,
      "Average score",
      marks.length
        ? (marks.reduce((s, m) => s + m.score, 0) / marks.length).toFixed(1) +
          "%"
        : "—",
      "marks",
    ],
  ];
  return (
    <>
      <Welcome students={students} />
      <div className="stats">
        {stats.map(([Icon, title, value, path]) => (
          <Link to={"/" + path} key={title} className="panel">
            <i>
              <Icon />
            </i>
            <div>
              {title}
              <strong>{value}</strong>
            </div>
            <ChevronRight />
          </Link>
        ))}
      </div>
      <LoggedStudents preview />
    </>
  );
}
function StudentCard({
  studentId,
  studentName,
  rollNumber,
  department,
  marks,
  email,
}) {
  return (
    <tr>
      <td>
        <Link to={"/students/" + studentId} className="person">
          <i className={"avatar a" + (studentId % 4)}>
            {studentName
              .split(/\s+/)
              .slice(0, 2)
              .map((n) => n[0])
              .join("")}
          </i>
          <div>
            {studentName}
            <small>{email}</small>
          </div>
        </Link>
      </td>
      <td>{rollNumber || "#" + studentId}</td>
      <td>
        <span className={"tag a" + (studentId % 4)}>{department}</span>
      </td>
      <td>
        <b>{marks}</b> / 100
      </td>
      <td>
        <Link aria-label={"View " + studentName} to={"/students/" + studentId}>
          <ChevronRight />
        </Link>
      </td>
    </tr>
  );
}
function StudentList({ preview = false }) {
  const { students } = useContext(Workspace),
    [q, set] = useState(""),
    [unit, filter] = useState("");
  const rows = students
    .filter(
      (s) =>
        (!unit || s.department === unit) &&
        [s.studentName, s.email, s.rollNumber, s.department]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .slice()
    .reverse();
  return (
    <section className="panel">
      <div className="line">
        <h2>{preview ? "Recent students" : "Student directory"}</h2>
        {preview ? (
          <Link to="/students">
            View all <ArrowRight />
          </Link>
        ) : (
          <Add kind="students" />
        )}
      </div>
      {!preview && (
        <div className="line filters">
          <Search />
          <input
            aria-label="Search students"
            placeholder="Search name, email or roll number"
            value={q}
            onChange={(e) => set(e.target.value)}
          />
          <select
            aria-label="Filter department"
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All departments</option>
            {[...new Set(students.map((s) => s.department))].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
      )}
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {["Student", "Roll number", "Department", "Marks", ""].map(
                (k) => (
                  <th key={k}>{k}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {(preview ? rows.slice(0, 5) : rows).map((s) => (
              <StudentCard key={s.studentId} {...s} />
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <p className="pad">No matching students.</p>}
    </section>
  );
}
function StudentDetails() {
  const { id } = useParams(),
    { students, marks, courses } = useContext(Workspace);
  const s = students.find((s) => s.studentId === +id);
  if (!s) return <Link to="/students">Return to directory</Link>;
  return (
    <section className="panel pad">
      <Link to="/students">
        <ArrowLeft /> Directory
      </Link>
      <div className="line">
        <h1>{s.studentName}</h1>
        <Actions kind="students" item={s} />
      </div>
      <p>
        {s.email} · {s.rollNumber} · {s.gender}
      </p>
      <p>
        {s.department} · Overall marks {s.marks}/100
      </p>
      <h2>Course results</h2>
      {marks
        .filter((m) => m.studentId === +id)
        .map((m) => (
          <p key={m.id}>
            {courses.find((c) => c.id === m.courseId)?.name || "#" + m.courseId}{" "}
            · {m.score}/100
          </p>
        ))}
    </section>
  );
}
function CourseList({ kind }) {
  const data = useContext(Workspace),
    isMark = kind === "marks";
  return (
    <section className="panel">
      <div className="line">
        <h2>{isMark ? "Course results" : "Course catalog"}</h2>
        <Add kind={kind} />
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {(isMark
                ? ["Student", "Course", "Score", ""]
                : ["Course", "Department", "Credits", ""]
              ).map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data[kind].map((x) => (
              <tr key={x.id}>
                <td>
                  {isMark
                    ? data.students.find((s) => s.studentId === x.studentId)
                        ?.studentName || "Student #" + x.studentId
                    : x.name}
                </td>
                <td>
                  {isMark
                    ? data.courses.find((c) => c.id === x.courseId)?.name ||
                      "Course #" + x.courseId
                    : x.department}
                </td>
                <td>{isMark ? x.score + "/100" : x.credits}</td>
                <td>
                  <Actions kind={kind} item={x} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!data[kind].length && <p className="pad">No records yet.</p>}
    </section>
  );
}
const LoggedStudents = withLogger(StudentList),
  LoggedCourses = withLogger(CourseList);
function canEdit(role, kind) {
  return role === "admin" || (role === "faculty" && kind === "marks");
}
function Add({ kind }) {
  const { role, edit } = useContext(Workspace);
  return (
    canEdit(role, kind) && (
      <button onClick={() => edit({ kind })}>
        <Plus />
        Add {names[kind]}
      </button>
    )
  );
}
function Actions({ kind, item }) {
  const { role, edit } = useContext(Workspace);
  return (
    canEdit(role, kind) && (
      <div className="actions">
        <button aria-label="Edit" onClick={() => edit({ kind, item })}>
          <PenLine />
        </button>
        <button
          aria-label="Delete"
          onClick={() => edit({ kind, item, remove: true })}
        >
          <Trash2 />
        </button>
      </div>
    )
  );
}
const fields = {
  students: [
    ["studentName", "Student name"],
    [
      "rollNumber",
      "Roll number",
      "text",
      {
        pattern: "[A-Za-z0-9\\-]{2,20}",
        title: "2–20 letters, digits or hyphens",
      },
    ],
    ["email", "Email", "email"],
    ["department", "Department"],
    ["gender", "Gender", "select"],
    ["marks", "Overall marks", "number", { min: 0, max: 100 }],
  ],
  courses: [
    ["name", "Course name"],
    ["department", "Department"],
    ["credits", "Credits", "number", { min: 1, max: 10 }],
  ],
  marks: [
    ["studentId", "Student", "select"],
    ["courseId", "Course", "select"],
    ["score", "Score", "number", { min: 0, max: 100 }],
  ],
};
function RegistrationForm({ kind, item, remove }) {
  const { edit, students, courses, refresh, token, marks } =
      useContext(Workspace),
    navigate = useNavigate();
  const [values, set] = useState(item || {}),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    dialog = useRef();
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  const options = {
    gender: ["Female", "Male", "Non-binary", "Unspecified"].map((x) => [x, x]),
    studentId: students.map((s) => [
      s.studentId,
      s.studentName + " · " + (s.rollNumber || s.studentId),
    ]),
    courseId: courses.map((c) => [c.id, c.name]),
  };
  async function submit(e) {
    e.preventDefault();
    wait(true);
    try {
      if (
        remove &&
        kind !== "marks" &&
        marks.some((m) =>
          kind === "students"
            ? m.studentId === item.studentId
            : m.courseId === item.id,
        )
      )
        throw Error("Delete the linked assessments first.");
      const saved = await request(
        kind + (item ? "/" + idOf(kind, item) : ""),
        token,
        remove ? "DELETE" : item ? "PUT" : "POST",
        remove ? undefined : values,
      );
      await refresh();
      edit(null);
      navigate(
        "/" +
          kind +
          (kind === "students" && !remove ? "/" + saved.studentId : ""),
      );
    } catch (err) {
      fail(err.message);
    } finally {
      wait(false);
    }
  }
  return (
    <dialog ref={dialog} onCancel={() => edit(null)}>
      <div className="line">
        <h2>
          {remove ? "Delete" : item ? "Edit" : "Add"} {names[kind]}
        </h2>
        <button className="plain" aria-label="Close" onClick={() => edit(null)}>
          <X />
        </button>
      </div>
      <form onSubmit={submit}>
        {remove ? (
          <p>Remove this {names[kind]} permanently?</p>
        ) : (
          fields[kind].map(([key, label, type = "text", attrs]) => {
            const props = {
              required: true,
              value: values[key] ?? "",
              onChange: (e) =>
                set({
                  ...values,
                  [key]:
                    e.target.value !== "" &&
                    (type === "number" || key.endsWith("Id"))
                      ? +e.target.value
                      : e.target.value,
                }),
            };
            return (
              <label key={key}>
                {label}
                {type === "select" ? (
                  <select {...props}>
                    <option value="">Select {label.toLowerCase()}</option>
                    {options[key].map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input {...props} {...attrs} type={type} />
                )}
              </label>
            );
          })
        )}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>
          {remove ? "Confirm deletion" : "Save " + names[kind]}
        </button>
      </form>
    </dialog>
  );
}
function Dashboard() {
  const { user } = useContext(AuthContext),
    [data, set] = useState(),
    [error, fail] = useState(""),
    [form, edit] = useState(null),
    [open, toggle] = useState(false);
  async function refresh() {
    fail("");
    try {
      const [students, courses, marks, notes] = await Promise.all(
        ["students", "courses", "marks", "marks/notifications"].map((p) =>
          request(p, user.token),
        ),
      );
      set({ students, courses, marks, notes });
    } catch (e) {
      fail(e.message);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  return (
    <Workspace.Provider value={{ ...data, ...user, edit, refresh }}>
      <Header />
      <main className="content">
        <div className="top">
          <b>Workspace</b>
          <div>
            <button
              className="plain"
              aria-label="Notifications"
              onClick={() => {
                toggle(!open);
                refresh();
              }}
            >
              <Bell />
            </button>
            <i className="avatar">{user.role[0].toUpperCase()}</i>
            {user.role}
          </div>
        </div>
        {open && (
          <section className="panel pad notes">
            <h2>Registration inbox</h2>
            {data?.notes
              .slice()
              .reverse()
              .map((n) => (
                <p key={n.id}>{n.message}</p>
              ))}
            {!data?.notes.length && "No notifications yet."}
          </section>
        )}
        {error ? (
          <div role="alert">
            {error}
            <button onClick={refresh}>Retry</button>
          </div>
        ) : !data ? (
          <p>Loading campus…</p>
        ) : (
          <Outlet />
        )}
        {form && <RegistrationForm {...form} />}
        <Footer />
      </main>
    </Workspace.Provider>
  );
}
export default function App() {
  const [user, setUser] = useState(null);
  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {!user ? (
        <Login />
      ) : (
        <Routes>
          <Route path="/" element={<Dashboard />}>
            <Route index element={<Home />} />
            <Route path="students" element={<LoggedStudents />} />
            <Route path="students/:id" element={<StudentDetails />} />
            {["courses", "marks"].map((k) => (
              <Route key={k} path={k} element={<LoggedCourses kind={k} />} />
            ))}
            <Route path="labs" element={<Labs />} />
            <Route
              path="about"
              element={
                <div className="panel pad">
                  <h1>About Iris</h1>
                  <p>
                    Iris brings registration, course planning and assessment
                    into one campus directory. Overall marks are entered
                    separately from course results.
                  </p>
                  <p>
                    Admins manage all records. Faculty can edit results.
                    Students have read-only access to the demo directory.
                  </p>
                </div>
              }
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Route>
        </Routes>
      )}
    </AuthContext.Provider>
  );
}
