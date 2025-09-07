import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-how-to-installment',
  imports: [],
  templateUrl: './how-to-installment.component.html',
  styleUrl: './how-to-installment.component.css'
})
export class HowToInstallmentComponent {
constructor(private router: Router) {}

goHome() {
  this.router.navigate(['/HomePage']);
}
}
