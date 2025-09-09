import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  QueryList,
  Renderer2,
  ViewChildren,
} from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';

@Component({
  selector: 'app-verification-code',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './verification-code.component.html',
  styleUrls: ['./verification-code.component.css'],
})
export class VerificationCodeComponent implements OnInit, AfterViewInit {
  // =================== Inputs & Outputs ===================
  @Input() phone!: string;
  @Input() nid!: string;
  @Input() source!: number;
  @Output() next = new EventEmitter<void>();
  @Output() personal = new EventEmitter<void>();
  @Output() back = new EventEmitter<void>();

  @ViewChildren('otpInput') inputs!: QueryList<ElementRef<HTMLInputElement>>;

  // =================== Properties ===================
  disable = true;
  resendTimer = 120;
  resendDisabled = false;
  intervalId: any;

  nationalId: any;
  showPopup = false;
  popupType: 'nafath' | 'expired' = 'nafath';
  errorMessage = '';
  phoneNumber: string;
  flow: 'register' | 'forget' = 'register';
  otpDigits: string[] = ['', '', '', ''];

  // =================== Constructor ===================
  constructor(private router: Router, private renderer: Renderer2, private auth: AuthService) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state as { [key: string]: any } | undefined;

    this.phoneNumber = state?.['mobile'] || this.auth.getFromSession('phone');
    this.nationalId = state?.['nid'] || this.auth.getFromSession('nid');
    this.flow = state?.['flow'] || 'register';
  }

  // =================== Lifecycle ===================
  ngOnInit(): void {
    if (this.source) {
      this.phoneNumber = this.phone;
      this.nationalId = this.nid;
    }

    // if (!this.nationalId || !this.phoneNumber) {
    //   this.router.navigate(['/Register']);
    // }
  }

  ngAfterViewInit(): void {
    const inputElements = this.inputs.toArray().map((ref) => ref.nativeElement);

    inputElements.forEach((input, index) => {
      this.renderer.listen(input, 'input', (e: Event) => {
        const target = e.target as HTMLInputElement;
        const [first, ...rest] = target.value;
        target.value = first ?? '';

        if (first && index < inputElements.length - 1) {
          const next = inputElements[index + 1];
          next.focus();
          next.value = rest.join('');
          next.dispatchEvent(new Event('input'));
        }

        this.checkAllInputsFilled(inputElements);
      });
    });
  }

  // =================== OTP Handling ===================
  getValues(): string {
    return this.inputs.toArray().map((ref) => ref.nativeElement.value).join('');
  }

  checkAllInputsFilled(elements: HTMLInputElement[]) {
    this.disable = !elements.every((el) => el.value.trim() !== '');
  }

verifyOtp() {
  const otp = this.getValues();
  const payload = {
    email: null,
    mobileNumber: this.phoneNumber,
    otpCode: otp,
    type: this.flow === 'forget' ? 2 : 1,
  };

  this.auth.verifyCode(payload).subscribe({
    next: (res) => {
      const userId = res.data?.id;
      if (userId) sessionStorage.setItem('userId', userId.toString());

      if (this.flow === 'forget') {
        this.router.navigate(['/CreatePassword'], {
          state: { mobile: this.phoneNumber, otpCode: otp, flow: this.flow, userId },
        });
      } else {
        this.router.navigate(['/CustomerQuestionnaire'], {
          state: { mobile: this.phoneNumber, otpCode: otp, flow: this.flow, userId },
        });
      }
    },
    error: (err) => {
      this.showPopup = true;
      this.popupType = 'expired';
      this.errorMessage = err.error?.message || 'حدث خطأ أثناء التحقق';
    },
  });
}


  maskedPhoneNumber(mobileNumber: string): string {
    const countryCode = mobileNumber.slice(0, 3); // 966
    const middlePart = mobileNumber.slice(3, 7);
    return `${countryCode} ${middlePart}******`;
  }
formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' + s : s}`;
}

  reSendOtp() {
    if (this.resendDisabled) return;

    this.clearInputs();
    this.otpDigits = ['', '', '', ''];
    this.resendDisabled = true;
    this.resendTimer = 120;

    this.intervalId = setInterval(() => {
      this.resendTimer--;
      if (this.resendTimer === 0) {
        clearInterval(this.intervalId);
        this.resendDisabled = false;
      }
    }, 1000);

    this.auth.loginWithMobileNumber(this.phoneNumber).subscribe({
      next: (resp) => console.log('OTP sent:', resp),
      error: (err) => console.error(err),
    });
  }

  clearInputs() {
    this.inputs.toArray().forEach((ref) => (ref.nativeElement.value = ''));
    this.disable = true;
    this.inputs.first?.nativeElement.focus();
  }

  backstep() {
    if (this.source) this.back.emit();
    else this.router.navigate(['/Register']);
  }
}
