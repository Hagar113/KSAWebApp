import { Component, OnDestroy, OnInit, ChangeDetectorRef } from '@angular/core';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { Router } from '@angular/router';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-contract-signature',
  templateUrl: './contract-signature.component.html',
  styleUrls: ['./contract-signature.component.css'],
})
export class ContractSignatureComponent implements OnInit, OnDestroy {
  showNafathPopup = false;
  showSuccessPopup = false;
  nafathTimer = 5;
  transactionId!: number;
  private timerInterval: any;
  transactionStatus!: number;

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  constructor(
    private loan: LoanService,
    private router: Router,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {
    const navigation = this.router.getCurrentNavigation();
    const transaction = navigation?.extras?.state?.['transactionId'];
    const transactionStatus = navigation?.extras?.state?.['transactionStatus'];
    this.transactionId = transaction;
    this.transactionStatus = transactionStatus;
    if (!this.transactionId) {
      this.router.navigate(['/CouponApproval']);
    }
  }
  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for contract signature popup
    this.loadCMSContent();

    if (this.transactionStatus && this.transactionStatus == 8) {
      this.showSuccessPopup = true;
      setTimeout(() => {
        this.activateTransaction();
      }, 5000);
    }
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    // Load contract signature popup content
    this.cmsService.getSectionStrings('contract_signature_popup', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = { ...this.cmsContent, ...strings };
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Contract Signature popup CMS content:', err);
      },
    });

    // Load Nafath verification screen content
    this.cmsService.getSectionStrings('nafath_verification_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = { ...this.cmsContent, ...strings };
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Nafath Verification screen CMS content:', err);
      },
    });

    // Load Imdaa screen content
    this.cmsService.getSectionStrings('imdaa_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = { ...this.cmsContent, ...strings };
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Imdaa screen CMS content:', err);
      },
    });
  }

  handleAccept() {
    this.signContract(true);
  }

  handleReject() {
    this.signContract(false);
  }

  closePopup() {
    this.showNafathPopup = false;
    this.showSuccessPopup = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  private startNafathTimer() {
    this.nafathTimer = 5;

    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    this.timerInterval = setInterval(() => {
      this.nafathTimer--;

      if (this.nafathTimer <= 0) {
        clearInterval(this.timerInterval);
        this.showNafathPopup = false;
        this.showSuccessPopup = true;
        setTimeout(() => {
          this.activateTransaction();
        }, 1000);
      }
    }, 1000);
  }

  resendReceipt() {
    alert('سيتم إعادة إرسال السند قريباً');
  }

  ngOnDestroy() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  signContract(sign: boolean) {
    this.loan.signContract(this.transactionId, sign).subscribe({
      next: (resp) => {
        if (sign) {
          this.showNafathPopup = true;
          this.startNafathTimer();
        } else {
          this.router.navigate(['/HomePage']);
        }
      },
    });
  }

  activateTransaction() {
    this.loan.activateTransaction(this.transactionId).subscribe({
      next: (resp) => {
        console.log(resp);
        this.router.navigate(['/PurchaseAndPickupSuccess'], {
          state: { data: resp.data },
        });
      },
    });
  }
}
