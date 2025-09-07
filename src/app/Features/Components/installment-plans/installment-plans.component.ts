import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { ISubmitWebTransaction } from '../../../Shared/Models/isubmit-web-transaction';
import { Isubmitplans } from '../../../Shared/Models/isubmitplans';

@Component({
  selector: 'app-installment-plans',
  imports: [CommonModule],
  templateUrl: './installment-plans.component.html',
  styleUrl: './installment-plans.component.css',
})
export class InstallmentPlansComponent {
  selectedPlan: any;
  onPlanSelected(plan: string) {
    this.selectedPlan = plan;
  }

  amount: number = 0;
  transactionId: number = 0;
  constructor(private router: Router, private loan: LoanService) {
    const navigation = this.router.getCurrentNavigation();
    const plans = navigation?.extras?.state?.['plans'];
    const amount = navigation?.extras?.state?.['amount'];
    const transaction = navigation?.extras?.state?.['transactionId'];
    this.installmentPlans = plans;
    this.amount = amount;
    this.transactionId = transaction;
    if (!this.installmentPlans) {
      this.router.navigate(['/CouponApproval']);
    }
  }
  // =================== Properties ===================

  installmentPlans = [
    { months: 6, monthlyPaid: 500 },
    { months: 9, monthlyPaid: 350 },
    { months: 12, monthlyPaid: 275 },
  ];
  // ===================================================

  selectPlan(plan: any) {
    this.selectedPlan = plan;
    console.log(plan);
  }

  checkIfSelectedPlan(plan: any) {
    console.log(this.selectedPlan);
    console.log(plan);
    console.log(this.selectedPlan == plan);
    return this.selectedPlan == plan;
  }

  nextStep() {
    if (this.selectedPlan) {
      // Submit Transaction Navigate To The Imda2
      let submitModel: Isubmitplans = {
        months: this.selectedPlan.months,
        interestRate: this.selectedPlan.interestRate,
        monthlyPaid: this.selectedPlan.monthlyPaid,
        transactionId: this.transactionId,
      };
      this.loan.submitTransaction(submitModel).subscribe({
        next: (resp) => {
          this.router.navigate(['/SuccessRequest'], {
            state: { transactionId: this.transactionId },
          });
        },
      });
    }
  }
}
