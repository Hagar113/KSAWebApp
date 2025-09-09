import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface Plan {
  months: number;
  monthlyPaid: number;
  interestRate?: number | null;
}

@Component({
  selector: 'app-plan-calculater',
  standalone: true,                 
  imports: [FormsModule,CommonModule],           
  templateUrl: './plan-calculater.component.html',
  styleUrls: ['./plan-calculater.component.css']
})
export class PlanCalculaterComponent {
  productPrice: number | null = null;
  plans: Plan[] = [];

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    if (nav?.extras?.state && nav.extras.state['plans']) {
      this.plans = nav.extras.state['plans'] as Plan[];
      this.productPrice = nav.extras.state['price'] ?? null;
    } else if (history.state && history.state['plans']) {
      this.plans = history.state['plans'] as Plan[];
      this.productPrice = history.state['price'] ?? null;
    } else {
      this.plans = [];
      this.productPrice = null;
    }
  }

  onBack() {
    this.router.navigate(['/InstallmentCalculator']);
  }

  onDownload() {
    console.log('Download button clicked');
  }
}
