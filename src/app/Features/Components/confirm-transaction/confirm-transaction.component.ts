import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-confirm-transaction',
  standalone: true,
  templateUrl: './confirm-transaction.component.html',
  styleUrls: ['./confirm-transaction.component.css']
})
export class ConfirmTransactionComponent {
  constructor(private router: Router) {}
  onNext() {
    this.router.navigate(['/Payment']); 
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
  onDownload() {
    console.log('تحميل التطبيق');
  }
}
