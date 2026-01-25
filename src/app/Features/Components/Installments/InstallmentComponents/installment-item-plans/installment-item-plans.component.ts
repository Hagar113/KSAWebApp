import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  TransactionResponse,
  SelectedChoice,
  Plan,
} from '../../InstallmentModel/installment';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LoanService } from '../../../../../Shared/Services/LoanService/loan-service';
import { IRecalculateOptions } from '../../../../../Shared/Models/i-recalculate-options';
import { CMSService } from '../../../../../Shared/Services/CMSService/cms.service';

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

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';
  //#endregion

  constructor(
    private router: Router,
    private loan: LoanService,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {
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
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for Plans Selection screen
    this.loadCMSContent();

    this.response.items.forEach((item, i) => {
      const existingChoice = this.selectedChoices.find(
        (c) => c.itemIndex === i
      );

      if (existingChoice) {
        (item as any).downPayment = existingChoice.downPayment;
      } else {
        (item as any).downPayment = i === 0 ? this.response.minDownPayment : 0;
      }
    });

    this.creditLimit = this.response.limit;
    this.remainingDBR = this.response.dbr;
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('Plans_Selection_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Plans Selection screen CMS content:', err);
        // Fallback to empty object - component will use default strings
        this.cmsContent = {};
      },
    });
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
  }

  onDownPaymentChangeForItem(downPayment: number, index: number) {
    if (!this.response) return;
    const item = this.response.items[index];

    if (downPayment < (item.minDownPayment ?? 0)) {
      this.validationMessage = `الحد الأدنى للدفعة المقدمة هو ${item.minDownPayment}`;
      return;
    }

    if (item.maxDownPayment < downPayment) {
      this.validationMessage = `الحد الأقصى للدفعة المقدمة هو ${item.maxDownPayment}`;
      item.downPayment = item.maxDownPayment;
      this.updateChoice(index, item.maxDownPayment);
      this.reCalculateOptions(item.maxDownPayment, index);
      return;
    }

    this.validationMessage = null;
    item.downPayment = downPayment;

    this.updateChoice(index, downPayment);

    this.reCalculateOptions(downPayment, index);
  }

  private updateChoice(index: number, downPayment: number) {
    const item = this.response.items[index];

    const existingChoice = this.selectedChoices.find(
      (c) => c.itemIndex === index
    );

    if (existingChoice) {
      existingChoice.downPayment = downPayment;
    } else {
      this.selectedChoices.push({
        itemIndex: index,
        itemName: item.itemName,
        plan: null as any,
        installmentAmount: item.installmentAmount,
        downPayment: downPayment,
        itemCode: item.itemCode,
      });
    }
  }

  isAllItemsSelected(): boolean {
    return this.response.items.every((_, i) =>
      this.selectedChoices.some((c) => c.itemIndex === i && c.plan)
    );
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

      this.updateChoiceAfterRecalculate(index, downPayment, resp.data);
    },
  });
}

private updateChoiceAfterRecalculate(index: number, downPayment: number, updatedItem: any) {
  const existingChoice = this.selectedChoices.find(
    (c) => c.itemIndex === index
  );

  if (existingChoice) {
    existingChoice.downPayment = downPayment;
    existingChoice.installmentAmount = updatedItem.installmentAmount;

    if (existingChoice.plan) {
      const newPlan = updatedItem.plans.find(
        (p: Plan) => p.months === existingChoice.plan.months
      );
      if (newPlan) {
        existingChoice.plan = newPlan;
      } else {
        existingChoice.plan = null as any;
      }
    }
  } else {
    this.selectedChoices.push({
      itemIndex: index,
      itemName: updatedItem.itemName,
      plan: null as any,
      installmentAmount: updatedItem.installmentAmount,
      downPayment: downPayment,
      itemCode: updatedItem.itemCode,
    });
  }
}




  
  //#endregion

  // -------------------------------
  // Plan Selection
  // -------------------------------
  isItemSelected(index: number): boolean {
    return this.selectedChoices.some((c) => c.itemIndex === index && c.plan);
  }

  isSelected(plan: Plan, itemIndex: number): boolean {
    return this.selectedChoices.some(
      (c) => c.itemIndex === itemIndex && c.plan?.months === plan.months
    );
  }

  isPlanDisabled(plan: Plan, itemIndex: number): boolean {
    const otherSelected = this.selectedChoices
      .filter((c) => c.itemIndex !== itemIndex && c.plan)
      .reduce((sum, c) => sum + c.plan?.monthlyPaid, 0);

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
      (sum, c) => sum + (c.plan?.monthlyPaid ?? 0),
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
    if (this.currentIndex < this.response.items.length - 1) {
      this.validationMessage = null;
      this.currentIndex++;
    } else {
      if (this.isAllItemsSelected()) {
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
