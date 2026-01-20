import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { SelectedChoice } from '../Installments/InstallmentModel/installment';
import { CommonModule } from '@angular/common';
import {
  Isubmitplans,
  SelectedPlan,
} from '../../../Shared/Models/isubmitplans';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-confirm-transaction',
  standalone: true,
  templateUrl: './confirm-transaction.component.html',
  imports: [CommonModule],
  styleUrls: ['./confirm-transaction.component.css'],
})
export class ConfirmTransactionComponent implements OnInit {
  //#region Variables
  choicedPlans: SelectedChoice[] = [];
  transactionId!: number;
  totalMonthly!: number;
  installmentLimit!: number;
  totalDownPayment!: number;
  installmentAmount!: number;
  currentDate = new Date();
  plans: any = [];

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';
  //#endregion

  //#region Constructor & OnInit
  constructor(
    private router: Router,
    private loan: LoanService,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {
    const navigation = this.router.getCurrentNavigation();
    const choices = navigation?.extras?.state?.['choices'];
    const trasaction = navigation?.extras?.state?.['transactionId'];
    const limit = navigation?.extras?.state?.['limit'];
    const plans = navigation?.extras?.state?.['plans'];
    if (!choices) {
      this.router.navigate(['/CouponApproval']);
    }
    this.installmentLimit = limit;
    this.choicedPlans = choices;
    this.transactionId = trasaction;
    this.plans = plans;
  }
  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for confirm transaction screen
    this.loadCMSContent();

    console.log('Choiced Plans', this.choicedPlans);
    console.log('Transaction Id', this.transactionId);
    this.totalMonthly = Math.round(
      this.choicedPlans.reduce(function (a, b: any) {
        return a + b.plan.monthlyPaid;
      }, 0)
    );
    this.totalDownPayment = Math.round(
      this.choicedPlans.reduce(function (a, b: any) {
        return a + b.downPayment;
      }, 0)
    );

    this.installmentAmount = Math.round(
      this.choicedPlans.reduce(function (a, b: any) {
        return a + b.installmentAmount;
      }, 0)
    );
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('confirm_transaction_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Confirm Transaction screen CMS content:', err);
        // Fallback to empty object - component will use default strings
        this.cmsContent = {};
      },
    });
  }
  //#endregion

  //#region Methods
  onNext() {
    if (this.totalDownPayment > 0) {
      this.router.navigate(['/Payment'], {
        state: {
          choices: this.choicedPlans,
          transactionId: this.transactionId,
        },
      });
    } else {
      this.submit();
    }
  }

  onBack(): void {
    this.router.navigate(['/InstallmentItemPlans'], {
      state: {
        choices: this.choicedPlans,
        plans: this.plans,
      },
    });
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
  onDownload() {
    console.log('تحميل التطبيق');
  }

  //#endregion

  //#region API Integrations
  submit() {
    console.log(this.choicedPlans);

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
    this.loan.submitTransaction(submitModel).subscribe({
      next: (response) => {
        console.log(response);
        this.router.navigate(['/FinanceConfirmationCall'], {
          state: {
            transactionId: this.transactionId,
          },
        });
      },
    });
  }
  //#endregion
}
