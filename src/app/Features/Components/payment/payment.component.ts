import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { SelectedChoice } from '../Installments/InstallmentModel/installment';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import {
  Isubmitplans,
  SelectedPlan,
} from '../../../Shared/Models/isubmitplans';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-payment',
  standalone: true,
  templateUrl: './payment.component.html',
  imports: [CommonModule],
  styleUrls: ['./payment.component.css'],
})
export class PaymentComponent implements OnInit {
  //#region Variables
  totalDownPayment!: number;
  choicedPlans: SelectedChoice[] = [];
  currentDate = new Date();
  transactionId!: number;
  selectedMethod: string | null = 'card'; // default selected

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';
  //#endregion

  //#region Constructor
  constructor(
    private router: Router,
    private loan: LoanService,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {
    const navigation = this.router.getCurrentNavigation();
    const choices = navigation?.extras?.state?.['choices'];
    const transaction = navigation?.extras?.state?.['transactionId'];
    this.choicedPlans = choices;
    this.transactionId = transaction;
  }
  //#endregion

  //#region OnInit
  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for down payment screen
    this.loadCMSContent();

    this.totalDownPayment = Math.round(
      this.choicedPlans.reduce(function (a: number, b: any) {
        return a + b.downPayment;
      }, 0)
    );
  }
  //#endregion

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('down_payment_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Down Payment screen CMS content:', err);
        this.cmsContent = {};
        this.cdr.detectChanges();
      },
    });
  }
  //#endregion

  //#region Methods

  selectPayment(method: string) {
    this.selectedMethod = method;
  }

  processPayment() {
    this.submit();
  }

  onBack(): void {
    window.history.back();
  }

  onDownloadApp(): void {
    const userAgent = navigator.userAgent || navigator.vendor;

    if (/android/i.test(userAgent))
      window.open(
        'https://play.google.com/store/apps/details?id=APP_ID',
        '_blank'
      );
    else if (/iPad|iPhone|iPod/.test(userAgent))
      window.open('https://apps.apple.com/app/idAPP_ID', '_blank');
    else alert('الرابط متاح فقط على الهواتف المحمولة');
  }

  //#region API Integrations
  submit() {
    console.log(this.choicedPlans);
    this.router.navigate(['/FinanceConfirmationCall'], {
      state: {
        transactionId: this.transactionId,
      },
    });
    let submitModel: Isubmitplans = {
      transactionId: this.transactionId,
      plans: this.choicedPlans.map(
        (x): SelectedPlan => ({
          downPayment: x.downPayment ?? 0,
          months: x.plan.months,
          itemCode: x.itemCode,
        })
      ),
    };

    console.log(submitModel);

    // let submitModel: Isubmitplans = {
    //   transactionId: this.transactionId,
    // };
    this.loan.submitTransaction(submitModel).subscribe({
      next: (response) => {
        console.log(response);
        if (this.selectedMethod) {
          this.router.navigate(['/FinanceConfirmationCall'], {
            state: {
              transactionId: this.transactionId,
            },
          });
        }
      },
    });
  }
  //#endregion
  //#endregion
}
