import { inject, Injectable, signal } from "@angular/core";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { tap } from "rxjs";
export interface Student {
  studentId?: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
  rollNumber?: string;
  gender?: string;
}
@Injectable({ providedIn: "root" })
export class StudentService {
  http = inject(HttpClient);
  session = signal("");
  login(username: string, password: string) {
    return this.http
      .post<{ token: string }>("/api/auth/login", { username, password })
      .pipe(tap((x) => this.session.set(x.token)));
  }
  getStudents() {
    return this.http.get<Student[]>("/api/students");
  }
  getStudentById(id: number) {
    return this.http.get<Student>("/api/students/" + id);
  }
  addStudent(s: Student) {
    return this.http.post<Student>("/api/students", s);
  }
  updateStudent(s: Student) {
    return this.http.put<Student>("/api/students/" + s.studentId, s);
  }
  deleteStudent(id: number) {
    return this.http.delete("/api/students/" + id);
  }
}
export function problem(e: HttpErrorResponse) {
  return (
    e.error?.message ||
    (e.status === 403
      ? "Admin access required."
      : e.status === 401
        ? "Check your credentials."
        : "Could not load data. Check the server and try again.")
  );
}
