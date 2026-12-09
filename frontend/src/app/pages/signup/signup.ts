import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-signup',
  imports: [RouterLink],
  templateUrl: './signup.html',
  styleUrl: '../../shared/auth.scss',
})
export class Signup {
  private readonly route = inject(ActivatedRoute);
  readonly invited = Boolean(this.route.snapshot.paramMap.get('token'));
  readonly role = signal<'patient' | 'professionnel'>('patient');
  readonly submitted = signal(false);

  selectRole(role: 'patient' | 'professionnel'): void {
    this.role.set(role);
  }

  simulateSignup(): void {
    this.submitted.set(true);
  }
}
