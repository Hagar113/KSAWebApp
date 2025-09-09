import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthService } from '../../Shared/Services/AuthService/auth-service';

interface LoginResponse {
  isSuccess: boolean;
  message?: string;
  data?: string;
  code?: number;
  exception?: any;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  phoneNumber: string = '';
  password: string = '';
  showPopup: boolean = false;
  popupMessage: string = '';

  phoneError: string = '';
  passwordError: string = '';

  attempts: number = 0;
  maxAttempts: number = 5;
  lockMinutes: number = 15;

  constructor(private router: Router, private auth: AuthService) {
    this.checkLockStatus();
  }

  // ================= Public Methods =================

  onSubmit(form: NgForm): void {
    this.phoneError = '';
    this.passwordError = '';

    if (!form.valid) {
      this.markFormAsTouched(form);
      return;
    }

    if (this.isLocked()) return;

  let trimmedPhone = this.phoneNumber.trim();
    const trimmedPass = this.password.trim();
if (!/^[0-9]{9}$/.test(trimmedPhone)) {
    this.phoneError = 'رقم الجوال يجب أن يكون 9 أرقام فقط';
    return;
  }

  trimmedPhone = `966${trimmedPhone}`;

    this.auth.mobileAppLogin(trimmedPhone, trimmedPass).subscribe({
      next: (res: LoginResponse) => {
        if (res.isSuccess && res.data) {
          this.auth.storeToken(res.data);
          this.router.navigate(['/HomePage']);
        } else {
          this.phoneError = 'تأكد من إدخال رقم جوال صحيح';
          this.passwordError = 'تأكد من إدخال رقم سري صحيح';
          this.handleFailedAttempt();
        }
      },
      error: (err) => {
        console.log('API Error:', err);
        this.phoneError = 'تأكد من إدخال رقم جوال صحيح';
        this.passwordError = 'تأكد من إدخال رقم سري صحيح';
        this.handleFailedAttempt();
      },
    });
  }

  onSignup(): void {
    this.router.navigate(['/Register']);
  }

  onBack(): void {
    if (window.history.length > 1) window.history.back();
    else alert('العودة إلى الصفحة الرئيسية');
  }

  onForgotPassword(): void {
    this.router.navigate(['/ForgetPassword']);
  }

  onDownloadApp(): void {
    const userAgent = navigator.userAgent || navigator.vendor;

    if (/android/i.test(userAgent))
      window.open('https://play.google.com/store/apps/details?id=APP_ID', '_blank');
    else if (/iPad|iPhone|iPod/.test(userAgent))
      window.open('https://apps.apple.com/app/idAPP_ID', '_blank');
    else alert('الرابط متاح فقط على الهواتف المحمولة');
  }

  closePopup(): void {
    this.showPopup = false;
  }

  // ================= Private Methods =================

  private handleFailedAttempt(): void {
    this.attempts++;
    if (this.attempts >= this.maxAttempts) {
      const lockUntil = new Date();
      lockUntil.setMinutes(lockUntil.getMinutes() + this.lockMinutes);
      localStorage.setItem('loginLockTime', lockUntil.toISOString());
      this.showError(
        `لقد تجاوزت الحد الأقصى لمحاولات تسجيل الدخول! حاول مرة أخرى بعد ${this.lockMinutes} دقيقة.`
      );
    }
  }

  private checkLockStatus(): void {
    const lockTime = localStorage.getItem('loginLockTime');
    if (lockTime) {
      const lockedUntil = new Date(lockTime).getTime();
      const now = new Date().getTime();
      if (now < lockedUntil) {
        const remaining = Math.ceil((lockedUntil - now) / 60000);
        this.showError(
          `لقد تجاوزت الحد الأقصى للمحاولات! حاول مرة أخرى بعد ${remaining} دقيقة.`
        );
      } else {
        this.attempts = 0;
        localStorage.removeItem('loginLockTime');
      }
    }
  }

  private isLocked(): boolean {
    const lockTime = localStorage.getItem('loginLockTime');
    if (!lockTime) return false;

    const lockedUntil = new Date(lockTime).getTime();
    const now = new Date().getTime();
    if (now < lockedUntil) {
      const remaining = Math.ceil((lockedUntil - now) / 60000);
      this.showError(
        `لقد تجاوزت الحد الأقصى للمحاولات! حاول مرة أخرى بعد ${remaining} دقيقة.`
      );
      return true;
    } else {
      this.attempts = 0;
      localStorage.removeItem('loginLockTime');
      return false;
    }
  }

  private showError(message: string): void {
    this.popupMessage = message;
    this.showPopup = true;
  }

  private markFormAsTouched(form: NgForm): void {
    Object.values(form.controls).forEach((control) => control.markAsTouched());
  }
}
