import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  TransactionResponse,
  SelectedChoice,
  Plan,
  Item,
} from '../../InstallmentModel/installment';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LoanService } from '../../../../../Shared/Services/LoanService/loan-service';
import { IRecalculateOptions } from '../../../../../Shared/Models/i-recalculate-options';
import { RecursiveAstVisitor } from '@angular/compiler';

@Component({
  selector: 'app-installment-item-plans',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './installment-item-plans.component.html',
  styleUrls: ['./installment-item-plans.component.css'],
})
export class InstallmentItemPlansComponent implements OnInit {
  //#region Variables
  response!: TransactionResponse;
  currentIndex: number = 0;
  selectedChoices: SelectedChoice[] = [];
  validationMessage: string | null = null;

  creditLimit: number = 0;
  remainingDBR: number = 0; // Remaining DBR

  //#endregion
  constructor(private router: Router, private loan: LoanService) {
    const navigation = this.router.getCurrentNavigation();
    const plans = navigation?.extras?.state?.['plans'];
    const choices = navigation?.extras?.state?.['choices'];
    if (!plans) {
      this.router.navigate(['/CouponApproval']);
    }
    this.response = plans;

    if (choices) {
      this.selectedChoices = choices;
    }
  }

  ngOnInit(): void {
    this.response.items.forEach((item, i) => {
      (item as any).downPayment = i === 0 ? this.response.minDownPayment : 0;
    });

    this.creditLimit = this.response.limit;
    this.remainingDBR = this.response.dbr;
  }

  // -------------------------------
  // Down Payment Handlers
  // -------------------------------
  onDownPaymentChange(downPayment: number) {
    if (!this.response) return;
    if (downPayment < (this.response.minDownPayment ?? 0)) {
      this.validationMessage = `الحد الأدنى للدفعة المقدمة هو ${this.response.minDownPayment}`;
      return;
    }

    this.validationMessage = null;
    // this.mockApiGetPlans(0, downPayment);
  }

  onDownPaymentChangeForItem(downPayment: number, index: number) {
    if (!this.response) return;
    console.log(downPayment);
    const item = this.response.items[index];
    if (downPayment < (this.response.items[index].minDownPayment ?? 0)) {
      this.validationMessage = `الحد الأدنى للدفعة المقدمة هو ${this.response.minDownPayment}`;
      return;
    }

    if (this.response.items[index].maxDownPayment < downPayment) {
      this.validationMessage = `الحد الأقصي للدفعة المقدمة هو ${this.response.items[index].maxDownPayment}`;
      this.response.items[index].downPayment =
        this.response.items[index].maxDownPayment;
      this.reCalculateOptions(this.response.items[index].maxDownPayment, index);

      return;
    }

    this.validationMessage = null;
    if (this.selectedChoices[index])
      this.selectedChoices[index].downPayment = downPayment;

    this.reCalculateOptions(downPayment, index);
    // this.mockApiGetPlans(index, downPayment);
  }

  //#region  API Integrations
  reCalculateOptions(downPayment: number, index: number) {
    let reCalculateModel: IRecalculateOptions = {
      transactionId: this.response.transactionId,
      itemCode: this.response.items[index].itemCode,
      downPayment: downPayment,
    };
    this.loan.reCalculateOptions(reCalculateModel).subscribe({
      next: (resp) => {
        this.response.items[index] = resp.data;
        this.response.items[index].downPayment = downPayment;
      },
    });
  }
  //#endregion

  // -------------------------------
  // Mock API Simulation
  // -------------------------------
  // mockApiGetPlans(index: number, downPayment: number) {
  //   const item = this.response.items[index];

  //   const mockResponse = {
  //     installmentAmount: item.installmentAmount - downPayment,
  //     plans: [
  //       {
  //         months: 3,
  //         monthlyPaid: 700,
  //         promo: true,
  //         promoMessage: 'عرض 3 شهور',
  //       },
  //       { months: 6, monthlyPaid: 400 },
  //       { months: 9, monthlyPaid: 300 },
  //       { months: 12, monthlyPaid: 250 },
  //     ],
  //   };

  //   this.response.items[index].plans = mockResponse.plans;
  //   this.response.items[index].InstallmentAmount =
  //     mockResponse.installmentAmount;
  //   (item as any).downPayment = downPayment;
  // }

  // -------------------------------
  // Plan Selection
  // -------------------------------
  isItemSelected(index: number): boolean {
    return this.selectedChoices.some((c) => c.itemIndex === index);
  }

  isSelected(plan: Plan, itemIndex: number): boolean {
    return this.selectedChoices.some(
      (c) => c.itemIndex === itemIndex && c.plan.months === plan.months
    );
  }

  isPlanDisabled(plan: Plan, itemIndex: number): boolean {
    const otherSelected = this.selectedChoices
      .filter((c) => c.itemIndex !== itemIndex)
      .reduce((sum, c) => sum + c.plan.monthlyPaid, 0);

    return otherSelected + plan.monthlyPaid > this.response.dbr;
  }

  selectPlan(plan: Plan, itemIndex: number) {
    if (this.isPlanDisabled(plan, itemIndex)) return;

    const item = this.response.items[itemIndex];
    const choice: SelectedChoice = {
      itemIndex,
      itemName: item.itemName,
      plan,
      installmentAmount: item.installmentAmount,
      downPayment: (item as any).downPayment || 0,
      itemCode: item.itemCode,
    };

    this.selectedChoices = this.selectedChoices.filter(
      (c) => c.itemIndex !== itemIndex
    );
    this.selectedChoices.push(choice);

    const totalMonthly = this.selectedChoices.reduce(
      (sum, c) => sum + c.plan.monthlyPaid,
      0
    );
    this.remainingDBR = this.response.dbr - totalMonthly;
  }

  // -------------------------------
  // Navigation
  // -------------------------------
  continue() {
    this.router.navigate(['/ConfirmTransaction'], {
      state: {
        choices: this.selectedChoices,
        transactionId: this.response.transactionId,
        limit: this.response.limit,
        plans: this.response,
      },
    });
  }

  nextItem() {
    console.log('Seleted Choices', this.selectedChoices);

    if (this.currentIndex < this.response.items.length - 1) {
      this.validationMessage = null;
      this.currentIndex++;
    } else {
      this.router.navigate(['/ConfirmTransaction'], {
        state: {
          choices: this.selectedChoices,
          transactionId: this.response.transactionId,
          limit: this.response.limit,
          plans: this.response,
        },
      });
    }
  }

  onBack() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
    } else {
      this.router.navigate(['/CouponApproval']);
    }
  }
  onDownloadApp() {}
}
