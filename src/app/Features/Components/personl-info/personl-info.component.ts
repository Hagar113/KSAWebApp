import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-personl-info',
  imports: [],
  templateUrl: './personl-info.component.html',
  styleUrl: './personl-info.component.css',
})
export class PersonlInfoComponent {
  @Output() next = new EventEmitter<void>();
  @Input() source!: number;

  constructor(private router: Router) {}

  goNext() {
    if (this.source) {
      this.next.emit();
    } else {
      this.router.navigate(['/CouponApproval']);
    }
  }
}
