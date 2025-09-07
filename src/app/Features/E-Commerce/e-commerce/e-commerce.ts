import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IGetPlans } from '../../../Shared/Models/i-get-plans';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { RegisterComponent } from '../../../Auth/register/register.component';
import { CommonModule } from '@angular/common';
import { VerificationCodeComponent } from '../../Components/verification-code/verification-code.component';
import { CouponApprovalComponent } from '../../Components/coupon-approval/coupon-approval.component';
import { PlansComponent } from '../plans/plans.component';
import { ConfirmRequestComponent } from '../confirm-request/confirm-request.component';
import { PurchaseConfirmationComponent } from '../purchase-confirmation/purchase-confirmation.component';
import { JarirRedirectComponent } from '../jarir-redirect/jarir-redirect.component';
import { InstallmentPaymentComponent } from '../../Components/installment-payment/installment-payment.component';
import { PersonlInfoComponent } from '../../Components/personl-info/personl-info.component';
import { TermsAndConditionsComponent } from '../../Components/terms-and-conditions/terms-and-conditions.component';

@Component({
  selector: 'app-e-commerce',
  imports: [
    CommonModule,
    RegisterComponent,
    VerificationCodeComponent,
    CouponApprovalComponent,
    PlansComponent,
    ConfirmRequestComponent,
    PurchaseConfirmationComponent,
    JarirRedirectComponent,
    InstallmentPaymentComponent,
    PersonlInfoComponent,
    TermsAndConditionsComponent,
  ],
  templateUrl: './e-commerce.html',
  styleUrl: './e-commerce.css',
})
export class ECommerce implements OnInit {
  currentStep: number = 1;
  merchantId: number = 1;
  nationalId: string = '';
  price = 2000;
  phoneNumber: string = '';
  couponAmount: number = 0;
  plan: IGetPlans | null = null;
  userId!: string;
  source: number = 1;
  plans: any;
  couponCode: string = '';
  transactionId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private loanService: LoanService
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.merchantId = params['merchantId'] || null;
      this.price = params['price'] || 1000; // Default price if not provided
      console.log('Merchant ID:', this.merchantId);
      console.log('Price:', this.price);
    });
  }

  getInstallmentsPlans(amount: number) {
    this.loanService.getPlans(this.merchantId, amount).subscribe({
      next: (resp) => {
        this.plans = resp.data;
      },
    });
  }

  getSelectedPlan(plan: IGetPlans) {
    this.plan = plan;
    console.log('Selected plan:', plan);
  }

  getPhoneNumber(phoneNumber: any) {
    console.log('Phone number received in layout:', phoneNumber);
    this.phoneNumber = phoneNumber;
  }

  getnationalId(nationalId: string) {
    console.log('getnationalId received in layout:', nationalId);
    this.nationalId = nationalId;
  }

  getcoupon(couponAmount: number) {
    console.log('couponAmount received in layout:', couponAmount);
    this.couponAmount = couponAmount;
    let installmentAmount =
      this.couponAmount > this.price ? this.price : this.couponAmount;
    this.getInstallmentsPlans(installmentAmount);
  }
  gettransactionId(transactionId: number) {
    console.log('transactionId received in layout:', transactionId);
    this.transactionId = transactionId;
  }
  getCouponCode(couponCode: string) {
    console.log('couponAmount received in layout:', couponCode);
    this.couponCode = couponCode;
  }
  getUserId(id: string) {
    this.userId = id;
    console.log(this.userId);
  }

  goToStep(step: number) {
    console.log(
      'Moving to step:',
      step,
      'Current phone number:',
      this.phoneNumber
    );
    this.currentStep = step;
  }
}
