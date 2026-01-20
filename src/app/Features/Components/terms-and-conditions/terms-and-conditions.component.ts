import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { RegisterDataService } from '../../../Shared/Services/RegisterDataService/register-data.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-terms-and-conditions',
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './terms-and-conditions.component.html',
  styleUrl: './terms-and-conditions.component.css',
})
export class TermsAndConditionsComponent implements OnInit {
  @Input() source!: number;
  @Output() next = new EventEmitter<void>();
  routed: boolean = false;

  // checkboxes values
  privacyTerms: boolean = true;
  thirdParty: boolean = true;
  financialRecords: boolean = true;

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  constructor(
    private router: Router,
    private savedData: RegisterDataService,
    private cmsService: CMSService
  ) {
    const navigation = this.router.getCurrentNavigation();
    const routes = navigation?.extras?.state?.['route'];
    this.routed = routes;
  }

  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for terms and conditions screen
    this.loadCMSContent();

    console.log(this.savedData.getRegisterData());
    if (
      Object.keys(this.savedData.getRegisterData()).length == 0 &&
      !this.routed
    ) {
      this.goBack();
    }
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('terms_and_conditions_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
      },
      error: (err) => {
        console.error('Error loading Terms and Conditions screen CMS content:', err);
        // Fallback to empty object - component will use default strings from template
        this.cmsContent = {};
      },
    });
  }

  // Getter to check if all are checked
  get allChecked(): boolean {
    return this.privacyTerms && this.thirdParty && this.financialRecords;
  }

  // Select All toggle
  toggleAll(event: any) {
    const checked = event.target.checked;
    this.privacyTerms = checked;
    this.thirdParty = checked;
    this.financialRecords = checked;
  }

  goBack(): void {
    if (this.source) {
      this.next.emit();
    } else {
      this.router.navigate(['/Register']);
    }
  }

  goToRegister() {
    if (this.source) {
      this.next.emit();
    } else {
      this.router.navigate(['/Register']);
    }
  }
}
