import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule],
  animations: [
    trigger('fadeInAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.95)' }),
        animate('1s ease-out', style({ opacity: 1, transform: 'scale(2)' }))
      ])
    ])
  ],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent {
  speed1 = -45;
  speed2 = 30;
  speed3 = 60;

  features = [
    {
      icon: '⚡',
      title: 'Real-Time Speed Tracking',
      description: 'Monitor vehicle speed with millisecond precision and instant alerts for speed violations'
    },
    {
      icon: '🌡️',
      title: 'Engine Temperature',
      description: 'Track engine thermal performance to prevent overheating and optimize efficiency'
    },
    {
      icon: '⛽',
      title: 'Fuel Consumption',
      description: 'Analyze fuel usage patterns and get recommendations for better fuel economy'
    },
    {
      icon: '⚙️',
      title: 'RPM Monitoring',
      description: 'Real-time engine RPM tracking for optimal performance and maintenance scheduling'
    },
    {
      icon: '🛣️',
      title: 'Distance & Routes',
      description: 'Comprehensive journey tracking with distance covered and route optimization'
    },
    {
      icon: '🔧',
      title: 'Predictive Maintenance',
      description: 'AI-powered predictions for maintenance needs before breakdowns occur'
    }
  ];

  constructor(private router: Router) {
    this.animateSpeedometers();
  }

  animateSpeedometers(): void {
    setInterval(() => {
      this.speed1 = -45 + Math.random() * 180;
      this.speed2 = -30 + Math.random() * 150;
      this.speed3 = 20 + Math.random() * 100;
    }, 2000);
  }

  navigateToAuth(): void {
    this.router.navigate(['/auth']);
  }
}



