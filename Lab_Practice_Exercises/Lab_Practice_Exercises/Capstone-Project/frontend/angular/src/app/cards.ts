import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  OnDestroy,
  OnInit,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { Student } from "./student.service";
import { RouterLink } from "@angular/router";
@Component({
  selector: "student-card",
  imports: [CommonModule],
  template: ` <button
    class="tile"
    [ngClass]="{ selected: active }"
    (click)="choose.emit(student)"
  >
    <small>{{ student.department | uppercase }}</small>
    <h3>{{ student.studentName }}</h3>
    <span [ngStyle]="{ color: student.marks >= 40 ? '#087261' : '#9e3050' }"
      >{{ student.marks | number: "1.0-1" }}% ·
      @switch (true) {
        @case (student.marks >= 85) {
          Distinction
        }
        @case (student.marks >= 40) {
          Pass
        }
        @default {
          Fail
        }
      }
    </span>
  </button>`,
})
export class ChildComponent implements OnChanges, OnDestroy, OnInit {
  @Input({ required: true }) student!: Student;
  @Input() active = false;
  @Output() choose = new EventEmitter<Student>();
  ngOnChanges() {
    console.log("Input change", this.student.studentId);
  }
  ngOnInit() {
    console.log("Init");
  }
  ngDoCheck() {
    console.debug("Check");
  }
  ngAfterContentInit() {
    console.debug("Content init");
  }
  ngAfterContentChecked() {
    console.debug("Content checked");
  }
  ngAfterViewInit() {
    console.debug("View init");
  }
  ngAfterViewChecked() {
    console.debug("View checked");
  }
  ngOnDestroy() {
    console.log("Card removed");
    this.choose.complete();
  }
}
export { ChildComponent as StudentCardComponent };
@Component({
  selector: "card-list",
  imports: [ChildComponent, CommonModule, RouterLink],
  template: ` @if (selected) {
      <p>
        <a [routerLink]="['/students', selected.studentId]"
          >{{ selected.studentName }} · {{ selected.email | lowercase }} →</a
        >
      </p>
    }
    <div class="cards">
      @for (s of students; track s.studentId) {
        <student-card
          [student]="s"
          [active]="s === selected"
          (choose)="selected = $event"
        />
      }
    </div>`,
})
export class ParentComponent {
  @Input() students: Student[] = [];
  selected?: Student;
}
