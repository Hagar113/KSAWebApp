import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../Shared/Services/AuthService/auth-service';
import { IRegister } from '../../Shared/Models/iregister';
import { RegisterDataService } from '../../Shared/Services/RegisterDataService/register-data.service';
import { ageRangeValidator } from '../../Validators/age-range.validator';
import { CMSService } from '../../Shared/Services/CMSService/cms.service';

interface ExistUserPinResponse {
  data?: {
    status?: number;
  };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
})
export class RegisterComponent implements OnInit {
  // =================== Inputs & Outputs ===================
  @Input() source!: number;
  @Input() price!: number;
  @Output() next = new EventEmitter<void>();
  @Output() terms = new EventEmitter<void>();
  @Output() getPhoneNumber = new EventEmitter<string>();
  @Output() getnid = new EventEmitter<string>();

  // =================== Properties ===================
  form!: FormGroup;
  showPopup: boolean = false;
  errorMessage: string = '';

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};
  currentLang: 'ar' | 'en' = 'ar';

  // =================== Constructor ===================
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private auth: AuthService,
    private registerDataService: RegisterDataService,
    private cmsService: CMSService
  ) {
    this.form = this.fb.group({
      nationalId: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{9}$/)]],
      birthdate: ['', [Validators.required, ageRangeValidator(21, 60)]],
      amount: ['', Validators.required],
    });
  }

  // =================== Lifecycle ===================
  ngOnInit(): void {
    // Set language to Arabic
    this.currentLang = 'ar';

    // Load CMS content for registration screen
    this.loadCMSContent();

    if (this.source) {
      this.amount?.setValue(this.price);
    }

    const savedData = this.registerDataService.getRegisterData();
    if (savedData) {
      this.form.patchValue(savedData);
    }
  }

  // =================== CMS Content Loading ===================
  private loadCMSContent(): void {
    this.cmsService
      .getSectionStrings('registration_screen', this.currentLang)
      .subscribe({
        next: (content) => {
          this.cmsContent = content;
        },
        error: (err) => {
          console.error('Error loading CMS content:', err);
          // Fallback to empty object - component will use empty strings
          this.cmsContent = {};
        },
      });
  }

  // =================== Navigation Methods ===================
  goToTerms(): void {
    this.emitFormData();
    this.registerDataService.setRegisterData(this.form.value);

    if (this.source) {
      this.terms.emit();
    } else {
      this.router.navigate(['/TermsAndConditions'], { state: { route: true } });
    }
  }

  goToMenu(): void {
    this.showPopup = false;
    this.router.navigate(['/Menu']);
  }
onDownloadApp(): void {
    const userAgent = navigator.userAgent || navigator.vendor;

    if (/android/i.test(userAgent))
      window.open('https://play.google.com/store/apps/details?id=APP_ID', '_blank');
    else if (/iPad|iPhone|iPod/.test(userAgent))
      window.open('https://apps.apple.com/app/idAPP_ID', '_blank');
    else alert('الرابط متاح فقط على الهواتف المحمولة');
  }
  // =================== Form Submission ===================
  onSubmit(): void {
    if (!this.form.valid) return;

    const nid = this.nationalId?.value;
    const mobile = this.getFullMobile();

    this.auth.existUserPin(nid, mobile).subscribe({
      next: (res: ExistUserPinResponse) => this.handleExistUserPinResponse(res),
      error: (err) => {
        console.error('ExistUserPIN error:', err);
        this.errorMessage = this.cmsContent['registration_national_id_error'] || 'حصل خطأ اثناء التحقق من المستخدم';
        this.showPopup = true;
      },
    });
  }

  private handleExistUserPinResponse(res: ExistUserPinResponse): void {
    const status = res.data?.status;

    if (status === 1) {
      this.router.navigate(['/login']);
    } else if (status === 2) {
      this.router.navigate(['/CreatePassword']);
    } else if (status === 3) {
      this.register();
    }
  }

  // =================== Registration ===================
  private register(): void {
    const model: IRegister = {
      email: null,
      dateOfBirth: this.birthdate?.value,
      nid: this.nationalId?.value,
      mobileNumber: this.getFullMobile(),
      neededAmount: this.amount?.value,
    };

    this.emitFormData();

    this.auth.Register(model).subscribe({
      next: () => {
        this.setValuesIntoSession();
        this.registerDataService.clearRegisterData();

        if (this.source) {
          this.next.emit();
        } else {
          this.router.navigate(['/VerificationCode'], {
            state: {
              nid: this.nationalId?.value,
              mobile: this.getFullMobile(),
            },
          });
        }
      },
      error: (err) => {
        this.showPopup = true;
        this.errorMessage = err.error?.message || this.cmsContent['registration_national_id_error'] || 'فشل التسجيل';
      },
    });
  }

  private emitFormData(): void {
    this.getPhoneNumber.emit(this.getFullMobile());
    this.getnid.emit(this.nationalId?.value);
  }

  private setValuesIntoSession(): void {
    this.auth.saveIntoSession('nid', this.nationalId?.value);
    this.auth.saveIntoSession('phone', this.getFullMobile());
  }

  private getFullMobile(): string {
    return '966' + this.phone?.value;
  }
   onLogin(): void {
    this.router.navigate(['/login']);
  }
  // =================== Getters ===================
  get nationalId() {
    return this.form.get('nationalId');
  }
  get phone() {
    return this.form.get('phone');
  }
  get birthdate() {
    return this.form.get('birthdate');
  }
  get amount() {
    return this.form.get('amount');
  }
}
