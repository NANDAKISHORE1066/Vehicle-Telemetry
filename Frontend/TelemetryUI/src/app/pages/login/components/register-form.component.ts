import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface RegisterData {
  username: string;
  password: string;
  email: string;
  role: string;
  department: string;
  adminToken: string;
}

@Component({
  selector: 'app-register-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register-form.component.html',
  styleUrls: ['../styles/register-form.component.css']
})
export class RegisterFormComponent {
  @Input() loading: boolean = false;
  @Input() error: string = '';
  @Input() success: string = '';

  @Output() submitRegister = new EventEmitter<RegisterData>();

  registerData: RegisterData = {
    username: '',
    password: '',
    email: '',
    role: 'User',
    department: '',
    adminToken: ''
  };

  onSubmit(): void {
    this.submitRegister.emit(this.registerData);
  }

  hasUpperCase(password: string): boolean {
    return /[A-Z]/.test(password);
  }

  hasLowerCase(password: string): boolean {
    return /[a-z]/.test(password);
  }

  hasNumber(password: string): boolean {
    return /[0-9]/.test(password);
  }

  hasSpecialChar(password: string): boolean {
    return /[!@#$%^&*(),.?":{}|<>]/.test(password);
  }
}
