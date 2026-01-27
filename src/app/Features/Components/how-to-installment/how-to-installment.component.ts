import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-how-to-installment',
  imports: [CommonModule, RouterModule],
  templateUrl: './how-to-installment.component.html',
  styleUrl: './how-to-installment.component.css'
})
export class HowToInstallmentComponent implements OnInit {
  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  constructor(
    private router: Router,
    private cmsService: CMSService,
    private cdr: ChangeDetectorRef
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
        this.cdr.detectChanges();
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
