import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';
import { CommonModule } from '@angular/common';

type PopupType = 'nafath' | 'expired' | null;

@Component({
  selector: 'app-customer-questionnaire',
  imports: [CommonModule],
  templateUrl: './customer-questionnaire.component.html',
  styleUrls: ['./customer-questionnaire.component.css']
})
export class CustomerQuestionnaireComponent implements OnInit {

  // -------------------------
  // Properties
  // -------------------------
  showPopup = false;  
  popupType: PopupType = null;  
  errorMessage = 'انتهت صلاحية رمز التحقق';  

  phoneNumber = '';
  nationalId = '';
  source: string | null = null;

  // -------------------------
  // Constructor
  // -------------------------
  constructor(
    private auth: AuthService, 
    private router: Router
  ) {}

  // -------------------------
  // Lifecycle
  // -------------------------
  ngOnInit(): void {
    this.loadSessionData();

  }

  // -------------------------
  // Private Helpers
  // -------------------------
  /** Load user data (phone, NID, source) from session */
  private loadSessionData(): void {
    this.phoneNumber = this.auth.getFromSession('phone') || '';
    this.nationalId = this.auth.getFromSession('nid') || '';
    this.source = this.auth.getFromSession('source') || null;
  }

  /** Show popup by type */
openPopup(type: PopupType): void {
  this.popupType = type;
  this.showPopup = true;

  if (type === 'nafath') {
    this.startTimer();

    setTimeout(() => {
      this.nafathVerified();
    }, 5000);
  }
}


  /** Handle Nafath verification */
nafathVerified(): void {
  console.log('Source:', this.source);

  this.auth.evaluateCustomer(this.phoneNumber, 1, this.nationalId).subscribe({
    next: (resp) => {
      this.auth.storeToken(resp.data.token);

      this.router.navigate(['/CreatePassword']);
      this.showPopup = false;

      console.log('Evaluate response:', resp);
    },
    error: (err) => {
      console.error('Evaluation error:', err);

      this.openPopup('expired');
      this.errorMessage = err.error?.message || 'حصل خطأ أثناء التحقق';
    }
  });
}

resendTimer = 120;
resendDisabled = true;
intervalId: any;
startTimer() {
  this.resendDisabled = true;
  this.resendTimer = 120;

  this.intervalId = setInterval(() => {
    this.resendTimer--;
    if (this.resendTimer === 0) {
      clearInterval(this.intervalId);
      this.resendDisabled = false;
    }
  }, 1000);
}

formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' + s : s}`;
}
  openNafathApp() {
  console.log('فتح تطبيق نفاذ');
}


  
}
