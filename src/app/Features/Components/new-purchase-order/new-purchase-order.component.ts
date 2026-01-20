import { Component, EventEmitter, OnInit, Output, ChangeDetectorRef } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';
import { HttpClient } from '@angular/common/http';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-new-purchase-order',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './new-purchase-order.component.html',
  styleUrls: ['./new-purchase-order.component.css'] 
})
export class NewPurchaseOrderComponent implements OnInit {
  purchaseForm!: FormGroup;
  @Output() closed = new EventEmitter<void>();
  @Output() success = new EventEmitter<void>();

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  constructor(
    private http: HttpClient,
    private auth: AuthService,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for new loan screen
    this.loadCMSContent();

    // Initialize form
    this.initializeForm();
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('new_loan_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading New Loan screen CMS content:', err);
        // Fallback to empty object - component will use default strings
        this.cmsContent = {};
      },
    });
  }

  private initializeForm() {
    this.purchaseForm = new FormGroup({
      requiredAmount: new FormControl(null, [Validators.required, Validators.min(1)]),
    });
  }

  close() {
    this.purchaseForm.reset();
    this.closed.emit();
  }

sendPurchaseRequest() {
  if (this.purchaseForm.valid) {
    const amount = this.purchaseForm.get('requiredAmount')?.value;

    this.auth.newLoanRequest(amount).subscribe({
      next: (res) => {
        this.success.emit();  
        this.close();
      },
      error: (err) => {
      }
    });
  }
}
}
