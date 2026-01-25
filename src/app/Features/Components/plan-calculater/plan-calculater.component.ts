import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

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
export class PlanCalculaterComponent implements OnInit {
  productPrice: number | null = null;
  plans: Plan[] = [];

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  constructor(
    private router: Router,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {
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

  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for installment plans screen
    this.loadCMSContent();
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('installment_plans_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading Installment Plans screen CMS content:', err);
        this.cmsContent = {};
      },
    });
  }
  //#endregion

  onBack() {
    this.router.navigate(['/InstallmentCalculator']);
  }

  onDownload() {
    console.log('Download button clicked');
  }
}
