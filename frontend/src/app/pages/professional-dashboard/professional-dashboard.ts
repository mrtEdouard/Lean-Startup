import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type Client = { id: number; name: string; detail: string; status: 'Actif' | 'En attente'; sessions: string };

@Component({ selector: 'app-professional-dashboard', imports: [RouterLink], templateUrl: './professional-dashboard.html', styleUrl: '../../shared/dashboard.scss' })
export class ProfessionalDashboard {
  readonly copied = signal(false);
  readonly activeTab = signal('home');
  readonly clients = signal<Client[]>([
    { id: 1, name: 'Camille Martin', detail: 'Reprise terrain', status: 'Actif', sessions: '3 / 4' },
    { id: 2, name: 'Thomas Leroy', detail: 'Renforcement genou', status: 'Actif', sessions: '2 / 3' },
    { id: 3, name: 'Sarah André', detail: 'Invitation envoyée', status: 'En attente', sessions: '—' },
  ]);

  unlink(id: number): void { if (confirm('Mettre fin à cette relation de suivi ?')) this.clients.update((list) => list.filter((client) => client.id !== id)); }
  copyInvite(): void { void navigator.clipboard?.writeText(`${location.origin}/invitation/demo-jean-dupont`); this.copied.set(true); }
  selectTab(tab: string): void { this.activeTab.set(tab); }
}
