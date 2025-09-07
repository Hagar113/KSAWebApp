import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-plans',
  imports: [CommonModule],
  templateUrl: './plans.component.html',
  styleUrl: './plans.component.css',
})
export class PlansComponent implements OnInit {
  @Input() amount!: number;
  @Input() price!: number;
  @Input() source!: number;
  @Input() plans!: any;
  @Output() next = new EventEmitter<void>();
  @Output() submit = new EventEmitter<any>();
  disable: boolean = true;
  constructor(private router: Router) {}
  ngOnInit(): void {
    console.log(this.plans);
  }

  // productData = {
  //   price: '5,000 SAR',
  //   creditLimit: '3,000 SAR',
  //   downPayment: '2,000 SAR',
  // };

  // plans = [
  //   { monthly: '833.33 SAR', months: 6 },
  //   { monthly: '600 SAR', months: 12 },
  //   { monthly: '400 SAR', months: 14 },
  //   { monthly: '300 SAR', months: 16 },
  // ];

  selectedPlanIndex: number | null = null;

  goBack() {
    console.log('Back clicked');
  }

  selectPlan(index: number) {
    this.selectedPlanIndex = index;
    this.disable = false;
    console.log(this.selectedPlanIndex);
  }

  continuePlan() {
    if (this.selectedPlanIndex !== null) {
      const selectedPlan = this.plans[this.selectedPlanIndex];
      console.log('Continue with:', selectedPlan);
      this.submit.emit(selectedPlan);
      this.next.emit();
    } else {
      console.log('Please select a plan first');
    }
  }
}
