import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { RegisterDataService } from '../../../Shared/Services/RegisterDataService/register-data.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-terms-and-conditions',
  imports: [RouterModule, CommonModule],
  templateUrl: './terms-and-conditions.component.html',
  styleUrl: './terms-and-conditions.component.css',
})
export class TermsAndConditionsComponent implements OnInit {
  // =================== Constructor ===================
  @Input() source!: number;
  @Output() next = new EventEmitter<void>();
  routed: boolean = false;
  constructor(private router: Router, private savedData: RegisterDataService) {
    const navigation = this.router.getCurrentNavigation();
    const routes = navigation?.extras?.state?.['route'];
    this.routed = routes;
  }
  ngOnInit(): void {
    console.log(this.savedData.getRegisterData());
    if (
      Object.keys(this.savedData.getRegisterData()).length == 0 &&
      !this.routed
    ) {
      this.goBack();
    }
  }

  // =================== Navigation Methods ===================

  goBack(): void {
    if (this.source) {
      this.next.emit();
    } else {
      this.router.navigate(['/Register']);
    }
  }

  goToTerms(): void {
    this.router.navigate(['/TermsAndConditions']);
  }

  goToRegister() {
    if (this.source) {
      this.next.emit();
    } else {
      this.router.navigate(['/Register']);
    }
  }
}
