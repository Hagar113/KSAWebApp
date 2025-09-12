import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-upload-bank-statement',
  imports: [],
  templateUrl: './upload-bank-statement.component.html',
  styleUrl: './upload-bank-statement.component.css'
})
export class UploadBankStatementComponent {
  uploadImageUrl: string = '';
  bankStatementUploaded: boolean = false;
  @Output() closed = new EventEmitter<void>();


  onFileSelected(event: Event): void {
    this.bankStatementUploaded = false;
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.uploadImageUrl = reader.result as string;
        this.bankStatementUploaded = true;
      }
      reader.readAsDataURL(file);

    }
  }

  close() {
    this.bankStatementUploaded = false;
    this.uploadImageUrl = '';
    this.closed.emit();
  }
  uploadFile(){
    // var formData = new FormData();
    // formData.append()
  }
}
