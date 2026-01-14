import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../Shared/Services/AuthService/auth-service';
import { CMSService } from '../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-create-password',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './create-password.component.html',
  styleUrls: ['./create-password.component.css'],
})
export class CreatePasswordComponent implements OnInit {
  currentPin: string = '';
  readonly maxLength: number = 6;
  dots: number[] = Array(this.maxLength).fill(0);

  phoneNumber: string = '';
  otpCode: string = '';
  flow: 'register' | 'forget' | 'TempPass' = 'register'; 
  userId?: any = 0;
  isTemporaryPassword: boolean = false;
oldPIN: string = '';

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {}; 

  constructor(
    private router: Router,
    private auth: AuthService,
    private cmsService: CMSService
  ) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state as { [key: string]: any } | undefined;

    this.phoneNumber = state?.['mobile'] ?? '';
    this.otpCode = state?.['otpCode'] ?? '';
    this.flow = state?.['flow'] ?? 'register';
    this.userId = state?.['userId'];
    this.isTemporaryPassword = state?.['isTemporaryPassword'] ?? false;
    this.oldPIN = state?.['oldPIN'] ?? '';

  }

  ngOnInit(): void {
    // Load CMS content for create password screen
    this.loadCMSContent();
  }

  // =================== CMS Content Loading ===================
  private loadCMSContent(): void {
    this.cmsService
      .getSectionStrings('create_password_screen', 'ar')
      .subscribe({
        next: (content) => {
          this.cmsContent = content;
        },
        error: (err) => {
          console.error('Error loading CMS content:', err);
          this.cmsContent = {};
        },
      });
  }

  addDigit(digit: string): void {
    if (this.currentPin.length >= this.maxLength) return;
    this.currentPin += digit;
    if (this.currentPin.length === this.maxLength) {
      this.savePinAndRedirect();
    }
  }

  deleteDigit(): void {
    if (this.currentPin.length > 0)
      this.currentPin = this.currentPin.slice(0, -1);
  }

  onBack(): void {
    if (confirm('هل تريد العودة؟ سيتم فقدان البيانات المدخلة.')) {
      window.history.back();
    }
  }

  private savePinAndRedirect(): void {
    console.log('Flow', this.flow);
    localStorage.setItem('firstPin', this.currentPin);

    const targetState: any = {
      flow: this.flow,
      mobile: this.phoneNumber,
      otpCode: this.otpCode,
      userId: this.flow === 'forget' ? 0 : this.userId,
      isTemporaryPassword: this.isTemporaryPassword,
        oldPIN: this.oldPIN  
    };

    this.router.navigate(['/confirmPin'], { state: targetState });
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
