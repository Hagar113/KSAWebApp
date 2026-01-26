import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-how-to-installment',
  imports: [],
  templateUrl: './how-to-installment.component.html',
  styleUrl: './how-to-installment.component.css'
})
export class HowToInstallmentComponent implements OnInit {
  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  constructor(
    private router: Router,
    private cmsService: CMSService
  ) {}

  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for how to installment screen
    this.loadCMSContent();
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('how_to_installment_screen', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
      },
      error: (err) => {
        console.error('Error loading How to Installment screen CMS content:', err);
        // Fallback to empty object - component will use default strings from template
        this.cmsContent = {};
      },
    });
  }

  goHome() {
    this.router.navigate(['/HomePage']);
  }
}
