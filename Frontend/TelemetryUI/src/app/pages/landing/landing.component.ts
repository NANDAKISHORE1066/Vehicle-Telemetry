import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="landing-container">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-content">
          <div class="hero-text">
            <div class="brand-logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <h1 class="hero-title">
              <span class="gradient-text">Vehicle Management System</span>
              <br>Real-time Telemetry & Analytics
            </h1>
            <p class="hero-subtitle">
              Monitor your fleet with precision. Track performance, analyze data, and optimize operations 
              with our advanced vehicle management platform
            </p>
            <button class="btn-cta" (click)="navigateToAuth()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M5 12h14"/>
                <path d="M12 5l7 7-7 7"/>
              </svg>
              Get Started
            </button>
          </div>
          <div class="hero-visual">
            <div class="speedometer-container">
              <div class="speedometer speed-1">
                <div class="speedo-needle" [style.transform]="'rotate(' + speed1 + 'deg)'"></div>
                <div class="speedo-center"></div>
                <div class="speedo-label">Speed</div>
                <div class="speedo-value">{{ (speed1 + 135) * 0.67 | number:'1.0-0' }} km/h</div>
              </div>
              <div class="speedometer speed-2">
                <div class="speedo-needle" [style.transform]="'rotate(' + speed2 + 'deg)'"></div>
                <div class="speedo-center"></div>
                <div class="speedo-label">RPM</div>
                <div class="speedo-value">{{ (speed2 + 135) * 20 | number:'1.0-0' }}</div>
              </div>
              <div class="speedometer speed-3">
                <div class="speedo-needle" [style.transform]="'rotate(' + speed3 + 'deg)'"></div>
                <div class="speedo-center"></div>
                <div class="speedo-label">Temp</div>
                <div class="speedo-value">{{ 60 + (speed3 + 135) * 0.2 | number:'1.0-0' }}°C</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Features Section -->
      <section class="features-section">
        <h2 class="section-title">What We Monitor</h2>
        <div class="features-grid">
          <div class="feature-card glass-effect" *ngFor="let feature of features">
            <div class="feature-icon">{{ feature.icon }}</div>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.description }}</p>
          </div>
        </div>
      </section>

      <!-- Stats Section -->
      <section class="stats-section glass-effect">
        <div class="stat-item">
          <div class="stat-value">24/7</div>
          <div class="stat-label">Real-Time Monitoring</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">99.9%</div>
          <div class="stat-label">Uptime Reliability</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">50+</div>
          <div class="stat-label">Data Points Tracked</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">1M+</div>
          <div class="stat-label">Readings Processed</div>
        </div>
      </section>

      <!-- Benefits Section -->
      <section class="benefits-section">
        <h2 class="section-title">Why Choose Our System?</h2>
        <div class="benefits-grid">
          <div class="benefit-item glass-effect">
            <span class="benefit-icon">⚡</span>
            <h3>Real-Time Analytics</h3>
            <p>Instant insights into vehicle performance with live data streaming and analysis</p>
          </div>
          <div class="benefit-item glass-effect">
            <span class="benefit-icon">🔔</span>
            <h3>Predictive Alerts</h3>
            <p>Get notified before issues become problems with AI-powered predictions</p>
          </div>
          <div class="benefit-item glass-effect">
            <span class="benefit-icon">📊</span>
            <h3>Comprehensive Reports</h3>
            <p>Detailed analytics and visualizations for informed decision making</p>
          </div>
          <div class="benefit-item glass-effect">
            <span class="benefit-icon">🔒</span>
            <h3>Secure Access</h3>
            <p>Role-based authentication ensuring your data stays protected</p>
          </div>
        </div>
      </section>

      <!-- CTA Section -->
      <section class="cta-section glass-effect">
        <h2>Ready to Monitor Your Vehicle Health?</h2>
        <p>Join thousands of users tracking their vehicle performance</p>
        <button class="btn-cta-large" (click)="navigateToAuth()">
          Get Started Now →
        </button>
      </section>
    </div>
  `,
  styles: [`
    .landing-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
      overflow-x: hidden;
    }

    .hero-section {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      position: relative;
      overflow: hidden;
    }

    .hero-section::before {
      content: '';
      position: absolute;
      width: 800px;
      height: 800px;
      background: radial-gradient(circle, rgba(167, 139, 250, 0.15) 0%, transparent 70%);
      border-radius: 50%;
      top: -300px;
      right: -200px;
      animation: float 8s ease-in-out infinite;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0) scale(1); }
      50% { transform: translateY(-30px) scale(1.05); }
    }

    .hero-content {
      max-width: 1200px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4rem;
      align-items: center;
      z-index: 1;
    }

    .brand-logo {
      width: 72px;
      height: 72px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 2rem;
      box-shadow: 0 4px 16px rgba(102, 126, 234, 0.2);
    }

    .brand-logo svg {
      width: 40px;
      height: 40px;
      color: white;
    }

    .hero-title {
      font-size: 3rem;
      font-weight: 900;
      line-height: 1.2;
      margin: 0 0 1.5rem 0;
      color: #e2e8f0;
    }

    .gradient-text {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .hero-subtitle {
      font-size: 1.15rem;
      color: #94a3b8;
      line-height: 1.8;
      margin-bottom: 2.5rem;
    }

    .btn-cta {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem 2.5rem;
      font-size: 1.1rem;
      font-weight: 700;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
    }

    .btn-cta svg {
      width: 20px;
      height: 20px;
    }

    .btn-cta:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
    }

    .speedometer-container {
      display: flex;
      flex-wrap: wrap;
      gap: 2rem;
      justify-content: center;
    }

    .speedometer {
      width: 150px;
      height: 150px;
      border-radius: 50%;
      background: conic-gradient(
        from -135deg,
        #ef4444 0deg,
        #f59e0b 90deg,
        #10b981 180deg,
        #3b82f6 270deg
      );
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
      animation: glow 2s ease-in-out infinite;
    }

    @keyframes glow {
      0%, 100% { box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2); }
      50% { box-shadow: 0 2px 12px rgba(102, 126, 234, 0.3); }
    }

    .speedometer::before {
      content: '';
      position: absolute;
      inset: 12px;
      border-radius: 50%;
      background: #0f172a;
    }

    .speedo-needle {
      position: absolute;
      width: 3px;
      height: 55px;
      background: linear-gradient(180deg, #ef4444 0%, #fca5a5 100%);
      border-radius: 1.5px;
      transform-origin: bottom center;
      bottom: 50%;
      left: 50%;
      margin-left: -1.5px;
      z-index: 2;
      box-shadow: 0 0 6px rgba(239, 68, 68, 0.5);
      transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .speedo-center {
      position: absolute;
      width: 16px;
      height: 16px;
      background: radial-gradient(circle, #ef4444 0%, #7f1d1d 100%);
      border-radius: 50%;
      z-index: 3;
      box-shadow: 0 0 8px rgba(239, 68, 68, 0.5);
    }

    .speedo-label {
      position: absolute;
      top: 30%;
      font-size: 0.7rem;
      font-weight: 600;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      z-index: 4;
    }

    .speedo-value {
      position: absolute;
      bottom: 25%;
      font-size: 1rem;
      font-weight: 700;
      color: #e2e8f0;
      z-index: 4;
    }

    .features-section {
      padding: 5rem 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .section-title {
      text-align: center;
      font-size: 2.5rem;
      font-weight: 800;
      color: #e2e8f0;
      margin-bottom: 3rem;
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
    }

    .feature-card {
      padding: 2rem;
      border-radius: 16px;
      text-align: center;
      transition: all 0.3s ease;
    }

    .feature-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
    }

    .feature-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .feature-card h3 {
      font-size: 1.3rem;
      font-weight: 700;
      color: #e2e8f0;
      margin: 0 0 1rem 0;
    }

    .feature-card p {
      color: #94a3b8;
      line-height: 1.6;
    }

    .stats-section {
      padding: 3rem;
      margin: 4rem 2rem;
      border-radius: 20px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 2rem;
      max-width: 1200px;
      margin-left: auto;
      margin-right: auto;
    }

    .stat-item {
      text-align: center;
    }

    .stat-value {
      font-size: 3rem;
      font-weight: 900;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .stat-label {
      font-size: 1rem;
      color: #94a3b8;
      margin-top: 0.5rem;
    }

    .benefits-section {
      padding: 5rem 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .benefits-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
    }

    .benefit-item {
      padding: 2rem;
      border-radius: 16px;
      text-align: center;
    }

    .benefit-icon {
      font-size: 3rem;
      display: block;
      margin-bottom: 1rem;
    }

    .benefit-item h3 {
      font-size: 1.3rem;
      font-weight: 700;
      color: #e2e8f0;
      margin: 0 0 1rem 0;
    }

    .benefit-item p {
      color: #94a3b8;
      line-height: 1.6;
    }

    .cta-section {
      text-align: center;
      padding: 4rem 2rem;
      margin: 4rem 2rem;
      border-radius: 20px;
      max-width: 800px;
      margin-left: auto;
      margin-right: auto;
    }

    .cta-section h2 {
      font-size: 2.5rem;
      font-weight: 800;
      color: #e2e8f0;
      margin: 0 0 1rem 0;
    }

    .cta-section p {
      font-size: 1.2rem;
      color: #94a3b8;
      margin-bottom: 2rem;
    }

    .btn-cta-large {
      padding: 1.2rem 3rem;
      font-size: 1.2rem;
      font-weight: 700;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
    }

    .btn-cta-large:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
    }

    @media (max-width: 768px) {
      .hero-content {
        grid-template-columns: 1fr;
        text-align: center;
      }

      .hero-title {
        font-size: 2.5rem;
      }

      .speedometer {
        width: 150px;
        height: 150px;
      }
    }
  `]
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
