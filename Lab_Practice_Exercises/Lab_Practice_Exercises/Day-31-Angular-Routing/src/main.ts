import { Component, inject } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideAnimations } from "@angular/platform-browser/animations";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import {
  provideRouter,
  RouterOutlet,
  RouterLink,
  Router,
} from "@angular/router";
import { FormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { MatToolbarModule } from "@angular/material/toolbar";
import { MatSidenavModule } from "@angular/material/sidenav";
import { MatButtonModule } from "@angular/material/button";
import { StudentComponent } from "./app/students";
import { Profile } from "./app/profile";
import { StudentService, problem } from "./app/student.service";
@Component({
  selector: "iris-header",
  imports: [MatToolbarModule],
  template: "<mat-toolbar>Iris · Academic office</mat-toolbar>",
})
class Header {}
@Component({
  selector: "iris-footer",
  template: "<footer>Iris Campus · Angular Material</footer>",
})
class Footer {}
@Component({
  imports: [CommonModule, RouterLink, MatButtonModule],
  template: `<section>
      <p>{{ date | date: "fullDate" }}</p>
      <h1>Student workspace</h1>
      <a mat-flat-button routerLink="/students">Browse students →</a>
    </section>
    <h2>Practice examples</h2>
    <p>Sample tuition · {{ fee | currency: "INR" }}</p>
    <div *ngIf="steps.length">
      <div *ngFor="let step of steps" [ngSwitch]="step">
        <p *ngSwitchCase="1">1. Find a student by department.</p>
        <p *ngSwitchDefault>2. Select a card to open a profile.</p>
      </div>
    </div>`,
})
class Home {
  date = new Date();
  fee = 25000;
  steps = [1, 2];
}
@Component({
  selector: "iris-root",
  imports: [
    Header,
    Footer,
    RouterOutlet,
    RouterLink,
    MatSidenavModule,
    MatButtonModule,
    FormsModule,
  ],
  template: ` <iris-header />
    @if (!api.session()) {
      <form (ngSubmit)="login()">
        <h1>Sign in</h1>
        <label
          >Username<input name="username" [(ngModel)]="name" required
        /></label>
        <label
          >Password<input
            name="password"
            type="password"
            [(ngModel)]="password"
            required
        /></label>
        <button mat-flat-button>Sign in</button>
        <p role="alert">{{ error }}</p>
      </form>
    } @else {
      <mat-sidenav-container
        ><mat-sidenav #menu mode="over"
          ><nav>
            <a routerLink="/home" (click)="menu.close()">Home</a
            ><a routerLink="/students" (click)="menu.close()">Students</a
            ><a routerLink="/add-student" (click)="menu.close()">Register</a>
          </nav></mat-sidenav
        >
        <mat-sidenav-content
          ><main>
            <div class="row">
              <button mat-button (click)="menu.toggle()">☰ Menu</button
              ><a mat-button routerLink="/students">Students</a
              ><button mat-button (click)="api.session.set(''); password = ''">
                Sign out
              </button>
            </div>
            <router-outlet /></main></mat-sidenav-content
      ></mat-sidenav-container>
    }
    <iris-footer />`,
})
class App {
  api = inject(StudentService);
  name = "admin";
  password = "";
  error = "";
  login() {
    this.api
      .login(this.name, this.password)
      .subscribe({ error: (e) => (this.error = problem(e)) });
  }
}
bootstrapApplication(App, {
  providers: [
    provideAnimations(),
    provideHttpClient(
      withInterceptors([
        (req, next) => {
          const token = inject(StudentService).session();
          return next(
            token && req.url.startsWith("/api/")
              ? req.clone({ setHeaders: { Authorization: "Bearer " + token } })
              : req,
          );
        },
      ]),
    ),
    provideRouter([
      { path: "home", component: Home },
      { path: "students", component: StudentComponent },
      { path: "students/:id", component: Profile },
      { path: "add-student", component: Profile },
      { path: "**", redirectTo: "home" },
    ]),
  ],
});
