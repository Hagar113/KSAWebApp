import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { QRCodeComponent } from 'angularx-qrcode';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-purchase-and-pickup-success',
  imports: [QRCodeComponent, CommonModule],
  templateUrl: './purchase-and-pickup-success.component.html',
  styleUrl: './purchase-and-pickup-success.component.css',
})
export class PurchaseAndPickupSuccessComponent {
  deliveryCode: string = '1235';
  codeBase: string = '';
  showPopup = false;
  constructor(private router: Router, private loan: LoanService) {
    const navigation = this.router.getCurrentNavigation();
    const deliveryCodeResp = navigation?.extras?.state?.['data'];
    this.deliveryCode = deliveryCodeResp?.deliveryCode ?? this.deliveryCode;
  }

  finishProcess() {
    this.router.navigate(['/HomePage']);
  }
}
