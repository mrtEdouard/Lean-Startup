import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({ selector: 'app-patient-dashboard', imports: [RouterLink], templateUrl: './patient-dashboard.html', styleUrl: '../../shared/dashboard.scss' })
export class PatientDashboard {
  readonly linked = signal(true);
  readonly requestDeclined = signal(false);
  readonly activeTab = signal('home');

  unlink(): void { if (confirm('Mettre fin au suivi avec Jean Dupont ?')) this.linked.set(false); }
  acceptRequest(): void { this.linked.set(true); this.requestDeclined.set(false); }
  declineRequest(): void { this.requestDeclined.set(true); }
  selectTab(tab: string): void { this.activeTab.set(tab); }
}
