import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-auth-toggle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './auth-toggle.component.html',
  styleUrls: ['../styles/auth-toggle.component.css']
})
export class AuthToggleComponent {
  @Input() isLogin: boolean = true;
  @Output() toggleMode = new EventEmitter<void>();

  onToggle(): void {
    this.toggleMode.emit();
  }
}
