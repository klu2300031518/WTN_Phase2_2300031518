import { Component, inject } from "@angular/core";
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  Validators,
} from "@angular/forms";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatButtonModule } from "@angular/material/button";
import { ActivatedRoute, Router } from "@angular/router";
import { StudentService, Student, problem } from "./student.service";
@Component({
  imports: [
    ReactiveFormsModule,
    FormsModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
  ],
  template: ` <h1>{{ id ? "Student profile" : "Register student" }}</h1>
    @if (loading) {
      <p>Loading profile…</p>
    }
    @if (error) {
      <p role="alert">{{ error }}</p>
    }
    @if (!loading && (!id || record)) {
      @if (!id) {
        <button mat-button (click)="traditional = !traditional">
          Use {{ traditional ? "reactive" : "template-driven" }} form
        </button>
      }
      @if (traditional) {
        <form #entry="ngForm" (ngSubmit)="entry.valid && save(draft)">
          @for (field of fields; track field.key) {
            <mat-form-field
              ><mat-label>{{ field.label }}</mat-label
              ><input
                matInput
                [type]="field.type"
                [name]="field.key"
                [(ngModel)]="draft[field.key]"
                required
                [email]="field.type === 'email'"
                [minlength]="field.key === 'studentName' ? 2 : 1"
                [pattern]="
                  field.key === 'rollNumber' ? '[A-Za-z0-9\\-]{2,20}' : '.*'
                "
                [min]="field.type === 'number' ? 0 : null"
                [max]="field.type === 'number' ? 100 : null"
              /><mat-error>{{ field.hint }}</mat-error></mat-form-field
            >
          }
          <button mat-flat-button [disabled]="busy">Register</button>
        </form>
      } @else {
        <form
          [formGroup]="form"
          (ngSubmit)="
            form.markAllAsTouched(); form.valid && save(form.getRawValue())
          "
        >
          @for (field of fields; track field.key) {
            <mat-form-field
              ><mat-label>{{ field.label }}</mat-label
              ><input
                matInput
                [type]="field.type"
                [formControlName]="field.key"
              /><mat-error>{{ field.hint }}</mat-error></mat-form-field
            >
          }
          <button mat-flat-button [disabled]="busy">Save student</button>
        </form>
      }
    }`,
})
export class Profile {
  api = inject(StudentService);
  router = inject(Router);
  id = Number(inject(ActivatedRoute).snapshot.paramMap.get("id"));
  traditional = false;
  error = "";
  busy = false;
  loading = false;
  record?: Student;
  draft: any = {};
  fields = [
    ["studentName", "Student name", "text", "Enter at least two characters"],
    [
      "rollNumber",
      "Roll number",
      "text",
      "Use 2–20 letters, digits or hyphens",
    ],
    ["email", "Email", "email", "Enter a valid email"],
    ["department", "Department", "text", "Department required"],
    ["gender", "Gender", "text", "Gender required"],
    ["marks", "Marks", "number", "Enter 0–100"],
  ].map(([key, label, type, hint]) => ({ key, label, type, hint }));
  form = inject(FormBuilder).nonNullable.group({
    studentName: ["", [Validators.required, Validators.minLength(2)]],
    rollNumber: [
      "",
      [Validators.required, Validators.pattern(/^[A-Za-z0-9-]{2,20}$/)],
    ],
    email: ["", [Validators.required, Validators.email]],
    department: ["", Validators.required],
    gender: ["", Validators.required],
    marks: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
  });
  ngOnInit() {
    if (this.id) {
      this.loading = true;
      this.api.getStudentById(this.id).subscribe({
        next: (s) => {
          this.record = s;
          this.form.patchValue(s);
          this.loading = false;
        },
        error: (e) => {
          this.error = problem(e);
          this.loading = false;
        },
      });
    }
  }
  save(s: Student) {
    this.busy = true;
    (this.id
      ? this.api.updateStudent({ ...this.record, ...s })
      : this.api.addStudent(s)
    ).subscribe({
      next: () => this.router.navigateByUrl("/students"),
      error: (e) => {
        this.busy = false;
        this.error = problem(e);
      },
    });
  }
}
