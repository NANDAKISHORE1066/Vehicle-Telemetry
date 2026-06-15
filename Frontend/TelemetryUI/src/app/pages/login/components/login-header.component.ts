import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './login-header.component.html',
  styleUrls: ['../styles/login-header.component.css']
})
export class LoginHeaderComponent {
  @Input() isLogin: boolean = true;
}
