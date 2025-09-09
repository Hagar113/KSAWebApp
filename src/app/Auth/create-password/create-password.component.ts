import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-create-password',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './create-password.component.html',
  styleUrls: ['./create-password.component.css'],
})
export class CreatePasswordComponent {
  currentPin: string = '';
  readonly maxLength: number = 6;
  dots: number[] = Array(this.maxLength).fill(0);

  phoneNumber: string = '';
  otpCode: string = '';
  flow: 'register' | 'forget' = 'register';
  userId?: number = 0;

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state as { [key: string]: any } | undefined;

    this.phoneNumber = state?.['mobile'] ?? '';
    this.otpCode = state?.['otpCode'] ?? '';
    this.flow = state?.['flow'] ?? 'register';
    this.userId = state?.['userId'] ?? Number(sessionStorage.getItem('userId'));
  }

  addDigit(digit: string): void {
    if (this.currentPin.length >= this.maxLength) return;
    this.currentPin += digit;
    if (this.currentPin.length === this.maxLength) {
      this.savePinAndRedirect();
    }
  }

  deleteDigit(): void {
    if (this.currentPin.length > 0) this.currentPin = this.currentPin.slice(0, -1);
  }

  onBack(): void {
    if (confirm('هل تريد العودة؟ سيتم فقدان البيانات المدخلة.')) {
      window.history.back();
    }
  }

  private savePinAndRedirect(): void {
    localStorage.setItem('firstPin', this.currentPin);

    setTimeout(() => {
      this.router.navigate(['/confirmPin'], {
        state: {
          flow: this.flow,
          mobile: this.phoneNumber,
          otpCode: this.otpCode,
          userId: this.flow == 'forget' ? 0 :this.userId, 
        },
      });
    }, 200);
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent): void {
    if (event.key >= '0' && event.key <= '9') this.addDigit(event.key);
    else if (event.key === 'Backspace') {
      event.preventDefault();
      this.deleteDigit();
    }
  }
}
