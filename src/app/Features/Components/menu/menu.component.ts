import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoanService } from '../../../Shared/Services/LoanService/loan-service';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-menu',
  imports: [CommonModule],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
})
export class MenuComponent implements OnInit {
  transactionStatus: any;
  // =================== Constructor ===================
  constructor(
    private router: Router,
    private auth: AuthService,
    private loan: LoanService
  ) {}
  ngOnInit(): void {
    this.loan.getCoupon().subscribe({
      next: (res) => {
        this.newLoanActive = false;
      },
      error: (err) => {
        if (err.error.message) {
          // Fetch Notification First And Check If There is Any Imda2 Pending Transaction
          this.getNotifications();
          this.newLoanActive = true;
        }
      },
    });
  }

  // =================== Navigation Methods ===================
  newLoanActive: boolean = false;
  goToPurchases(): void {
    this.router.navigate(['/Purchases']);
  }

  goToMyInstallments(): void {
    this.router.navigate(['/MyInstallment']);
  }

  goToRegister(): void {
    this.router.navigate(['/Register']);
  }

  newLoanRequest() {
    console.log(this.newLoanActive);
    if (this.newLoanActive) {
      this.newLoanActive = false;
      this.auth.newLoanRequest(1000).subscribe({
        next: (Response) => {
          this.router.navigate(['/CouponApproval']);
        },
        error: (err) => {
          this.newLoanActive = true;
        },
      });
    } else {
      this.router.navigate(['/CouponApproval']);
    }
  }

  getNotifications() {
    this.loan.getNotifications().subscribe({
      next: (response) => {
        console.log(response);
        let firstclickableNotifications = response.data.find(
          (x: any) => x.clickable
        );
        console.log(firstclickableNotifications);
        if (firstclickableNotifications) {
          this.transactionStatus = firstclickableNotifications.status;
          if (this.transactionStatus == 3) {
            this.newLoanActive = false;
          }
        }
      },
    });
  }
}
