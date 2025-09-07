import { Component } from '@angular/core';

@Component({
  selector: 'app-installment-calculator',
  imports: [],
  templateUrl: './installment-calculator.component.html',
  styleUrl: './installment-calculator.component.css'
})
export class InstallmentCalculatorComponent {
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

