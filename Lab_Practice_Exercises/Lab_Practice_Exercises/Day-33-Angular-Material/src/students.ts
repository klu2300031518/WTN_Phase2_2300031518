import { Component, inject, ViewChild, OnInit, OnDestroy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink, Router } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { MatTableModule, MatTableDataSource } from "@angular/material/table";
import { MatPaginator, MatPaginatorModule } from "@angular/material/paginator";
import { MatSort, MatSortModule } from "@angular/material/sort";
import {
  MatDialog,
  MatDialogModule,
  MAT_DIALOG_DATA,
} from "@angular/material/dialog";
import { MatButtonModule } from "@angular/material/button";
import { Subscription } from "rxjs";
import { Student, StudentService, problem } from "./student.service";
import { ParentComponent } from "./cards";
@Component({
  imports: [MatButtonModule, MatDialogModule],
  template: `<h2 mat-dialog-title>Delete {{ name }}?</h2>
    <mat-dialog-content
      >This permanently removes the student.</mat-dialog-content
    ><mat-dialog-actions
      ><button mat-button mat-dialog-close>Cancel</button
      ><button mat-flat-button [mat-dialog-close]="true">
        Delete
      </button></mat-dialog-actions
    >`,
})
class Confirm {
  name = inject(MAT_DIALOG_DATA);
}
@Component({
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    ParentComponent,
  ],
  template: ` <div class="row">
      <h1>Student directory</h1>
      <a mat-flat-button routerLink="/add-student">Add student</a>
    </div>
    <div class="row">
      <select
        aria-label="Department"
        [(ngModel)]="department"
        (ngModelChange)="filter($event)"
      >
        <option value="">All departments</option>
        @for (d of departments; track d) {
          <option>{{ d }}</option>
        }
      </select>
      <button mat-button (click)="cards = !cards">
        {{ cards ? "Table view" : "Card view" }}
      </button>
    </div>
    @if (loading) {
      <p>Loading students…</p>
    }
    @if (error) {
      <p role="alert">{{ error }}</p>
    }
    <div [hidden]="cards" class="table">
      <table mat-table [dataSource]="data" matSort>
        @for (field of fields; track field) {
          <ng-container [matColumnDef]="field"
            ><th mat-header-cell *matHeaderCellDef mat-sort-header>
              {{ labels[field] }}
            </th>
            <td mat-cell *matCellDef="let row">
              {{ row[field] }}
            </td></ng-container
          >
        }
        <ng-container matColumnDef="action"
          ><th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let row">
            <a mat-button [routerLink]="['/students', row.studentId]"
              >View / edit</a
            ><button mat-button (click)="remove(row)">Delete</button>
          </td></ng-container
        >
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr mat-row *matRowDef="let row; columns: columns"></tr>
      </table>
      <mat-paginator [pageSize]="5" [pageSizeOptions]="[5, 10, 20]" />
    </div>
    @if (cards) {
      <card-list [students]="data.filteredData" />
    }`,
})
export class StudentComponent implements OnInit, OnDestroy {
  service = inject(StudentService);
  dialog = inject(MatDialog);
  subs = new Subscription();
  data = new MatTableDataSource<Student>();
  labels: Record<string, string> = {
    studentName: "Name",
    department: "Department",
    email: "Email",
    marks: "Marks",
  };
  fields = Object.keys(this.labels);
  columns = [...this.fields, "action"];
  cards = false;
  loading = true;
  error = "";
  department = "";
  departments: string[] = [];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  ngOnInit() {
    this.data.filterPredicate = (s, d) => s.department === d;
    this.load();
  }
  ngAfterViewInit() {
    this.data.paginator = this.paginator;
    this.data.sort = this.sort;
  }
  filter(d: string) {
    this.data.filter = d;
    this.paginator.firstPage();
  }
  load() {
    this.subs.add(
      this.service.getStudents().subscribe({
        next: (rows) => {
          this.data.data = rows;
          this.departments = [...new Set(rows.map((s) => s.department))];
          this.loading = false;
          this.error = "";
        },
        error: (e) => {
          this.error = problem(e);
          this.loading = false;
        },
      }),
    );
  }
  remove(row: Student) {
    this.dialog
      .open(Confirm, { data: row.studentName })
      .afterClosed()
      .subscribe((ok) => {
        if (ok)
          this.subs.add(
            this.service.deleteStudent(row.studentId!).subscribe({
              next: () => {
                this.department = "";
                this.filter("");
                this.load();
              },
              error: (e) => (this.error = problem(e)),
            }),
          );
      });
  }
  ngOnDestroy() {
    this.subs.unsubscribe();
  }
}
