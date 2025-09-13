import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, Output } from '@angular/core';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';

@Component({
  selector: 'app-upload-bank-statement',
  standalone: true,
  templateUrl: './upload-bank-statement.component.html',
  styleUrl: './upload-bank-statement.component.css',
})
export class UploadBankStatementComponent {
  uploadImageUrl: string = '';
  bankStatementUploaded: boolean = false;
  selectedFile: File | null = null;

  @Output() closed = new EventEmitter<void>();
  @Output() uploaded = new EventEmitter<void>();
  constructor(private http: HttpClient, private auth: AuthService) {}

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
