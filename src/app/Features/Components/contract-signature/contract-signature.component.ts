import { Component, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-contract-signature',
  templateUrl: './contract-signature.component.html',
  styleUrls: ['./contract-signature.component.css']
})
export class ContractSignatureComponent implements OnDestroy {
  showNafathPopup = false;
  showSuccessPopup = false;
  nafathTimer = 5;
  private timerInterval: any;

  handleAccept() {
    this.showNafathPopup = true;
    this.startNafathTimer();
  }

  handleReject() {
    alert('تم رفض عقد التمويل');
  }

  closePopup() {
    this.showNafathPopup = false;
    this.showSuccessPopup = false;
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  private startNafathTimer() {
    this.nafathTimer = 5;

    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    this.timerInterval = setInterval(() => {
      this.nafathTimer--;

      if (this.nafathTimer <= 0) {
        clearInterval(this.timerInterval);
        this.showNafathPopup = false;
        this.showSuccessPopup = true;
      }
    }, 1000);
  }

  resendReceipt() {
    alert('سيتم إعادة إرسال السند قريباً');
  }

  ngOnDestroy() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }
}
