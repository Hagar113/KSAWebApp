import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

@Component({
  selector: 'app-upload-bank-statement',
  standalone: true,
  templateUrl: './upload-bank-statement.component.html',
  styleUrl: './upload-bank-statement.component.css',
})
export class UploadBankStatementComponent implements OnInit {
  uploadImageUrl: string = '';
  bankStatementUploaded: boolean = false;
  selectedFile: File | null = null;

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  @Output() closed = new EventEmitter<void>();
  @Output() uploaded = new EventEmitter<void>();
  
  constructor(
    private http: HttpClient,
    private auth: AuthService,
    private cmsService: CMSService
  ) {}

  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for account statement popup screen
    this.loadCMSContent();
  }

  // =================== CMS Methods ===================
  private loadCMSContent(): void {
    this.cmsService.getSectionStrings('account_statement_popup', this.currentLang).subscribe({
      next: (strings) => {
        this.cmsContent = strings;
      },
      error: (err) => {
        console.error('Error loading Account Statement popup CMS content:', err);
        // Fallback to empty object - component will use default strings from template
        this.cmsContent = {};
      },
    });
  }

  onFileSelected(event: Event): void {
    this.bankStatementUploaded = false;
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.uploadImageUrl = reader.result as string;
        this.bankStatementUploaded = true;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  uploadFile() {
    if (!this.selectedFile) return;

    const formData = new FormData();
    formData.append('File', this.selectedFile, this.selectedFile.name);

    this.auth.uploadDocuments(formData).subscribe({
      next: (res) => {
        console.log('Upload success:', res);
        this.uploaded.emit();
        this.close();
      },
      error: (err) => {
        console.error('Upload error:', err);
      },
    });
  }

  close() {
    this.bankStatementUploaded = false;
    this.uploadImageUrl = '';
    this.selectedFile = null;
    this.closed.emit();
  }
}
