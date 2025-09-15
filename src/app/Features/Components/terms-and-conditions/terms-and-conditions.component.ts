import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { RegisterDataService } from '../../../Shared/Services/RegisterDataService/register-data.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-terms-and-conditions',
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './terms-and-conditions.component.html',
  styleUrl: './terms-and-conditions.component.css',
})
export class TermsAndConditionsComponent implements OnInit {
  @Input() source!: number;
  @Output() next = new EventEmitter<void>();
  routed: boolean = false;

  // checkboxes values
  privacyTerms: boolean = true;
  thirdParty: boolean = true;
  financialRecords: boolean = true;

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

  // Getter to check if all are checked
  get allChecked(): boolean {
    return this.privacyTerms && this.thirdParty && this.financialRecords;
  }

  // Select All toggle
  toggleAll(event: any) {
    const checked = event.target.checked;
    this.privacyTerms = checked;
    this.thirdParty = checked;
    this.financialRecords = checked;
  }

  goBack(): void {
    if (this.source) {
      this.next.emit();
    } else {
      this.router.navigate(['/Register']);
    }
  }

  goToRegister() {
    if (this.source) {
      this.next.emit();
    } else {
      this.router.navigate(['/Register']);
    }
  }
}
