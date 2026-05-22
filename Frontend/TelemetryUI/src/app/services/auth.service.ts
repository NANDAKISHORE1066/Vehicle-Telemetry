import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, throwError } from 'rxjs';

export interface User {
  userId: number;
  username: string;
  role: string;
  email?: string;
  department?: string;
  isActive?: boolean;
  createdAt?: Date;
  token?: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  role: string;
  department?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;
  private apiUrl = 'http://localhost:5000/api/auth';

  constructor(private http: HttpClient) {
    const storedUser = localStorage.getItem('currentUser');
    this.currentUserSubject = new BehaviorSubject<User | null>(
      storedUser ? JSON.parse(storedUser) : null
    );
    this.currentUser = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  public get isAdmin(): boolean {
    return this.currentUserValue?.role === 'Admin';
  }

  public get isUser(): boolean {
    return this.currentUserValue?.role === 'User';
  }

  public get isAuthenticated(): boolean {
    return this.currentUserValue !== null;
  }

  public get userId(): number | undefined {
    return this.currentUserValue?.userId;
  }

  public get role(): string | undefined {
    return this.currentUserValue?.role;
  }

  public get username(): string | undefined {
    return this.currentUserValue?.username;
  }

  login(username: string, password: string): Observable<User> {
    console.log('AuthService: Attempting login for', username);
    return this.http.post<any>(`${this.apiUrl}/login`, { username, password })
      .pipe(
        tap(response => {
          console.log('AuthService: Login response received', response);
          const user: User = {
            userId: response.userId,
            username: response.username,
            role: response.role
          };
          console.log('AuthService: Storing user', user);
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUserSubject.next(user);
        }),
        catchError(error => {
          console.error('AuthService: Login error', error);
          return throwError(() => error);
        })
      );
  }

  register(registerData: RegisterRequest): Observable<any> {
    console.log('AuthService: Attempting registration', registerData);
    return this.http.post<any>(`${this.apiUrl}/register`, registerData)
      .pipe(
        tap(response => {
          console.log('AuthService: Registration response', response);
        }),
        catchError(error => {
          console.error('AuthService: Registration error', error);
          return throwError(() => error);
        })
      );
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }
}
