import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../Shared/Services/AuthService/auth-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CMSService } from '../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-forget-password',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.css'],
})
export class ForgetPasswordComponent implements OnInit {
  phoneNumber: string = '';
  isLoading: boolean = false;

  @ViewChild('phoneInput') phoneInputRef!: ElementRef<HTMLInputElement>;

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  constructor(
    private authService: AuthService,
    private router: Router,
    private cmsService: CMSService
  ) {}

  ngOnInit(): void {
    this.loadCMSContent(); // Load CMS content
    setTimeout(() => this.phoneInputRef?.nativeElement.focus(), 0);
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('reset_password_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
      },
      error: (err) => {
        console.error('Error loading Reset Password screen CMS content:', err);
      },
    });
  }

  handleSubmit(event: Event): void {
    event.preventDefault();

    if (!this.isPhoneValid()) {
      this.phoneInputRef?.nativeElement.focus();
      return;
    }

    this.sendOtp();
  }

  goToVerification(): void {
    if (!this.isPhoneValid()) return;
    this.sendOtp();
  }

  private sendOtp(): void {
    this.isLoading = true;
    const fullPhone = `966${this.phoneNumber}`;

    this.authService.SendOtpForChangePIN(fullPhone).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.isSuccess) {
          this.router.navigate(['/VerificationCode'], {
            state: {
              mobile: fullPhone,
              flow: 'forget',
            },
          });
        } else {
          alert(res.message || this.cmsContent['reset_password_send_error'] || 'فشل إرسال الرمز');
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error(err);
        alert(this.cmsContent['reset_password_server_error'] || 'حصل خطأ في الاتصال بالسيرفر');
      },
    });
  }

  onInputChange(): void {
    this.phoneNumber = this.phoneNumber.replace(/[^0-9]/g, '').slice(0, 9);
  }
  onBack() {
    this.router.navigate(['/login']);
  }
  // ---------- Private Helpers ----------
  isPhoneValid(): boolean {
    return /^[0-9]{9}$/.test(this.phoneNumber.trim());
  }
}
