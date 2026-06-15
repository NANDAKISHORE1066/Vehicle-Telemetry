import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface LoginCredentials {
  username: string;
  password: string;
}

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-form.component.html',
  styleUrls: ['../styles/login-form.component.css']
})
export class LoginFormComponent {
  @Input() loading: boolean = false;
  @Input() error: string = '';
  @Input() success: string = '';
  @Input() isAnimating: boolean = false;
  @Input() isError: boolean = false;

  @Output() submitLogin = new EventEmitter<LoginCredentials>();

  loginData: LoginCredentials = {
    username: '',
    password: ''
  };

  onSubmit(): void {
    this.submitLogin.emit(this.loginData);
  }
}
