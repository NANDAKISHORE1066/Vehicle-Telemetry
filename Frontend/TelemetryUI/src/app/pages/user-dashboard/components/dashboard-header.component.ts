import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeToggleComponent } from '../../../components/layout/theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-dashboard-header',
  standalone: true,
  imports: [CommonModule, ThemeToggleComponent],
  templateUrl: './dashboard-header.component.html',
  styleUrls: ['../styles/dashboard-header.component.css']
})
export class DashboardHeaderComponent {
  @Input() username: string = '';
  @Output() logout = new EventEmitter<void>();

  onLogout() {
    this.logout.emit();
  }
}
