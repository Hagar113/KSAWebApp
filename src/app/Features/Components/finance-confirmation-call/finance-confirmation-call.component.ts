import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-finance-confirmation-call',
  templateUrl: './finance-confirmation-call.component.html',
  styleUrls: ['./finance-confirmation-call.component.css'],
})
export class FinanceConfirmationCallComponent implements OnInit, OnDestroy {
  timeRemaining = 119;
  timerValue = '1:59';
  private intervalId: any;
  private timeoutId: any;
  transactionId!: number;

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  constructor(
    private router: Router,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {
    const navigation = this.router.getCurrentNavigation();
    const transaction = navigation?.extras?.state?.['transactionId'];
    this.transactionId = transaction;
    if (!this.transactionId) {
      this.router.navigate(['/CouponApproval']);
    }
  }

  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for financial call screen
    this.loadCMSContent();

    this.startTimer();

    this.timeoutId = setTimeout(() => {
      this.router.navigate(['/ContractSignature'], {
        state: {
          transactionId: this.transactionId,
        },
      });
    }, 5000);
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('financial_call_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Financial Call screen CMS content:', err);
        // Fallback to empty object - component will use default strings
        this.cmsContent = {};
      },
    });
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }

  private startTimer(): void {
    this.updateTimer();
    this.intervalId = setInterval(() => {
      if (this.timeRemaining > 0) {
        this.timeRemaining--;
        this.updateTimer();
      } else {
        this.timerValue = '0:00';
        clearInterval(this.intervalId);
      }
    }, 1000);
  }

  private updateTimer(): void {
    const minutes = Math.floor(this.timeRemaining / 60);
    const seconds = this.timeRemaining % 60;
    this.timerValue = `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  onReconnect(): void {
    alert('جاري إعادة الاتصال...');
    this.resetTimer();
  }

  onDownload(): void {
    alert('جاري تحميل التطبيق...');
  }

  onBack(): void {
    window.history.back();
  }

  onDownloadApp(): void {}

  private resetTimer(): void {
    clearInterval(this.intervalId);
    this.timeRemaining = 119;
    this.startTimer();
  }
}
