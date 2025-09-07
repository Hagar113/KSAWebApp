import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-payment',
  standalone: true,
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css']
})
export class PaymentComponent {
    constructor(private router: Router) {}

  selectedMethod: string | null = 'card'; // default selected

  selectPayment(method: string) {
    this.selectedMethod = method;
  }

processPayment() {
    if (this.selectedMethod) {
      this.router.navigate(['/FinanceConfirmationCall']);
    }
  }
  
onBack(): void {
    window.history.back();
  }


  onDownloadApp(): void {
    const userAgent = navigator.userAgent || navigator.vendor;

    if (/android/i.test(userAgent))
      window.open('https://play.google.com/store/apps/details?id=APP_ID', '_blank');
    else if (/iPad|iPhone|iPod/.test(userAgent))
      window.open('https://apps.apple.com/app/idAPP_ID', '_blank');
    else alert('الرابط متاح فقط على الهواتف المحمولة');
  }
}
