import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../Shared/Services/AuthService/auth-service';

@Component({
  selector: 'app-confirm-pin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-pin.component.html',
  styleUrls: ['./confirm-pin.component.css'],
})
export class ConfirmPinComponent {
  currentPin: string = '';
  readonly maxLength: number = 6;
  dots: number[] = Array(this.maxLength).fill(0);

  showPopup: boolean = false;
  popupState: 'loading' | 'success' | 'error' | null = null;

  flow: 'register' | 'forget' | 'TempPass' = 'register';
  phoneNumber: string = '';
  otpCode: string = '';
  userId?: number;
  isTemporaryPassword: boolean = false;
  oldPIN: string = ''; 
  constructor(private router: Router, private auth: AuthService) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state as { [key: string]: any } | undefined;

    this.flow = state?.['flow'] ?? 'register';
    this.phoneNumber = state?.['mobile'] ?? '';
    this.otpCode = state?.['otpCode'] ?? '';
    this.userId = state?.['userId'];
    this.isTemporaryPassword = state?.['isTemporaryPassword'] ?? false;
    this.oldPIN = state?.['oldPIN'] ?? '';

    if (this.flow === 'register') {
      this.userId = this.auth.getuserId();
    }
  }

  goBack() {
    this.router.navigate(['/CreatePassword']);
  }

  addDigit(digit: string): void {
    if (this.currentPin.length >= this.maxLength) return;
    this.currentPin += digit;
    if (this.currentPin.length === this.maxLength) {
      this.validatePin();
    }
  }

  deleteDigit(): void {
    if (this.currentPin.length > 0)
      this.currentPin = this.currentPin.slice(0, -1);
  }

  onBack(): void {
    if (confirm('هل تريد العودة؟ سيتم فقدان البيانات المدخلة.'))
      window.history.back();
  }

  goHome(): void {
    this.showPopup = false;
    this.router.navigate(['/HomePage']);
  }

  goToCreatePass(): void {
    this.showPopup = false;
    this.router.navigate(['/CreatePassword']);
  }

  private validatePin(): void {
    const firstPin = localStorage.getItem('firstPin');
    this.showPopup = true;
    this.popupState = 'loading';

    setTimeout(() => {
      if (this.currentPin === firstPin) {
        this.createPin();
      } else {
        this.popupState = 'error';
        this.currentPin = '';
      }
    }, 500);
  }

  private createPin(): void {
    this.showPopup = true;
    this.popupState = 'loading';

    if (this.flow === 'forget') {
      // Forget PIN flow
      const payload = {
        mobileNumber: this.phoneNumber,
        otpCode: this.otpCode,
        newPIN: this.currentPin,
        confirmNewPIN: this.currentPin,
      };

      this.auth.resetPin(payload).subscribe({
        next: (res) => {
          if (res.isSuccess) {
            this.popupState = 'success';
            this.auth.storeToken(res.data);

            setTimeout(() => {
              this.router.navigate(['/HomePage']);
            }, 2000);
          } else {
            this.popupState = 'error';
          }
        },
        error: (err) => {
          console.error('ResetPIN failed:', err);
          this.popupState = 'error';
        },
      });
    } else if (this.flow === 'TempPass') {
      // TempPass flow
      if (!this.userId) {
        console.error('userId is required for TempPass flow');
        this.popupState = 'error';
        return;
      }

      const payload = {
        oldPIN: this.oldPIN,
  newPIN: this.currentPin,
  confirmNewPIN: this.currentPin,
      };

      this.auth.changePin(payload).subscribe({
        next: (res) => {
          if (res.isSuccess) {
            this.popupState = 'success';
            this.auth.storeToken(res.data); 

            setTimeout(() => {
              this.router.navigate(['/HomePage'], {
                state: {
                  flow: 'register',
                  userId: this.userId,
                  mobile: this.phoneNumber,
                  isTemporaryPassword: false,
                },
              });
            }, 2000);
          } else {
            this.popupState = 'error';
          }
        },
        error: (err) => {
          console.error('ChangePIN failed:', err);
          this.popupState = 'error';
        },
      });
    } else {
      // Register flow
      if (!this.userId) {
        console.error('userId is required for CreatePIN/ResetPIN');
        this.popupState = 'error';
        return;
      }

      this.auth
        .createPin(this.currentPin, this.currentPin, this.userId)
        .subscribe({
          next: (res) => {
            this.popupState = 'success';
            this.auth.storeToken(res.data);

            if (this.auth.getFromSession('existUser') === 'false') {
              this.router.navigate(['/CouponApproval']);
            } else {
              this.router.navigate(['/HomePage']);
            }
          },
          error: (err) => {
            console.error('CreatePIN failed:', err);
            this.popupState = 'error';
          },
        });
    }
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
