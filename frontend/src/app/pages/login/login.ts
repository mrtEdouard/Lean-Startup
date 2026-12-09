import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [RouterLink],
  templateUrl: './login.html',
  styleUrl: '../../shared/auth.scss',
})
export class Login {
  private readonly router = inject(Router);

  loginAs(role: 'patient' | 'professionnel'): void {
    void this.router.navigate(['/app', role]);
  }
}
