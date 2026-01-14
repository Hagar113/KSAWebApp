import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../Shared/Services/AuthService/auth-service';
import { CommonModule } from '@angular/common';
import { Question } from '../../../Shared/Models/question';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { QuestionService } from '../../../Shared/Services/QuestionService/question.service';
import { CMSService } from '../../../Shared/Services/CMSService/cms.service';

type PopupType = 'nafath' | 'expired' | null;

@Component({
  selector: 'app-customer-questionnaire',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customer-questionnaire.component.html',
  styleUrls: ['./customer-questionnaire.component.css'],
})
export class CustomerQuestionnaireComponent implements OnInit {
  // -------------------------
  // Properties
  // -------------------------
  showPopup = false;
  popupType: PopupType = null;
  errorMessage = 'انتهت صلاحية رمز التحقق';

  phoneNumber = '';
  nationalId = '';
  source: string | null = null;
  allQuestions: Question[] = [];
  categories: { id: number; name: string }[] = [];
  activeCategoryId = 1;
  form: FormGroup;
  submittedAnswers: any[] = [];
  errors:string="";

  // =================== CMS Content Properties ===================
  cmsContent: Record<string, string> = {};

  // -------------------------
  // Constructor
  // -------------------------
  constructor(
    private auth: AuthService,
    private router: Router,
    private fb: FormBuilder,
    private questionsService: QuestionService,
    private cmsService: CMSService
  ) {
    this.form = this.fb.group({});
  }

  // -------------------------
  // Lifecycle
  // -------------------------
  ngOnInit(): void {
    // Load CMS content for nafath verification screen
    this.loadCMSContent();
    this.loadSessionData();
    this.questionsService.getQuestions().subscribe({
      next: (qr) => {
        if(qr.isSuccess){
          let qs = qr.data;
          this.allQuestions = qs.sort((a, b) => a.displayOrder - b.displayOrder);

          // extract categories
          this.categories = [...new Map(
            this.allQuestions.map(q => [q.questionCategoryID, { id: q.questionCategoryID, name: q.questionCategory }])
          ).values()];

          this.buildForm();
        }
        else{
          alert(qr.message);
        }

      },
      error: (err) => {
        // alert(err.message);
      },
    });
  }
  get currentQuestions(): Question[] {
    return this.allQuestions.filter(
      (q) => q.questionCategoryID === this.activeCategoryId
    );
  }
goToFirstCategory() {
  this.activeCategoryId = this.categories[0].id;
}
isCurrentCategoryInvalid(): boolean {
  if (!this.categories.length) return true;

  const currentCategoryId = this.activeCategoryId;
  const currentQuestions = this.allQuestions.filter(
    q => q.questionCategoryID === currentCategoryId
  );

  const requiredQuestions = currentQuestions.filter(q => q.isRequired);

  for (const q of requiredQuestions) {
    const control = this.form.get(q.questionId.toString());
    if (!control || control.invalid || !control.value) {
      return true; 
    }
  }

  return false; 
}



  buildForm() {
    const group: any = {};
    this.allQuestions.forEach((q) => {
      const validators = [];
      if (q.isRequired) validators.push(Validators.required);

      if (q.inputType === 4) {
        // Currency: allow numbers only
        validators.push(Validators.pattern(/^\d+(\.\d{1,2})?$/));
      }
      else if (q.inputType === 5) {
        // integers only
        validators.push(Validators.pattern(/^\d+$/));
      }

      group[q.questionId] = ['', validators];
    });
    this.form = this.fb.group(group);
  }
  onNext() {
    // move to next category
    const currentIndex = this.categories.findIndex(
      (c) => c.id === this.activeCategoryId
    );
    if (currentIndex < this.categories.length - 1) {
      this.activeCategoryId = this.categories[currentIndex + 1].id;
    } else {
      this.onSubmit();
    }
  }

  onSubmit() {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      const errors = this.getFormValidationErrors();
      console.log(errors);
      this.errors = errors.join('\n');
      alert("الرجاء التحقق من الحقول التالية:\n" + errors.join('\n'));
      return;
    }
    const answers = this.allQuestions.map((q) => ({
      questionId: q.questionId,
      answerValue: this.form.get(q.questionId.toString())?.value,
    }));

    const payload = {
      mobileNumber: this.phoneNumber,
      nationalId: this.nationalId,
      answers,
    };

    this.questionsService.submitAnswers(payload).subscribe({
      next: (res) => {
        if (res.isSuccess) this.openPopup('nafath');
        // alert(res.message);
      },
      error: (err) => {
        console.log(err);
        // alert(err.message);
      },
    });
  }

  // -------------------------
  // Private Helpers
  // -------------------------
  /** Load user data (phone, NID, source) from session */
  private loadSessionData(): void {
    this.phoneNumber = this.auth.getFromSession('phone') || '';
    this.nationalId = this.auth.getFromSession('nid') || '';
    this.source = this.auth.getFromSession('source') || null;
  }

  /** Show popup by type */
  openPopup(type: PopupType): void {
    this.popupType = type;
    this.showPopup = true;

    if (type === 'nafath') {
      this.startTimer();

      setTimeout(() => {
        this.nafathVerified();
      }, 5000);
    }
  }

  /** Handle Nafath verification */
  nafathVerified(): void {
    console.log('Source:', this.source);

    this.auth.evaluateCustomer(this.phoneNumber, 1, this.nationalId).subscribe({
      next: (resp) => {
        this.auth.storeToken(resp.data.token);
        this.auth.saveIntoSession("existUser", resp.data.isExistUser);
        this.router.navigate(['/CreatePassword']);
        this.showPopup = false;

        console.log('Evaluate response:', resp);
      },
      error: (err) => {
        console.error('Evaluation error:', err);

        this.openPopup('expired');
        this.errorMessage = err.error?.message || 'حصل خطأ أثناء التحقق';
      },
    });
  }

  resendTimer = 120;
  resendDisabled = true;
  intervalId: any;
  startTimer() {
    this.resendDisabled = true;
    this.resendTimer = 120;

    this.intervalId = setInterval(() => {
      this.resendTimer--;
      if (this.resendTimer === 0) {
        clearInterval(this.intervalId);
        this.resendDisabled = false;
      }
    }, 1000);
  }

  formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' + s : s}`;
  }
  openNafathApp() {
    console.log('فتح تطبيق نفاذ');
  }
  onBack() {
    //add functionality for going back
  }

  checkSubmitBtnDisabled(): boolean {
    const currentIndex = this.categories.findIndex(
      (c) => c.id === this.activeCategoryId
    );
    return !this.form.valid && currentIndex == this.categories.length - 1;
    //return currentIndex == this.categories.length - 1;
  }
  getFormValidationErrors(): string[] {
    const errorMessages: string[] = [];

    this.allQuestions.forEach((q) => {
      const control = this.form.get(q.questionId.toString());

      if (control && control.errors) {
        if (control.errors['required']) {
          errorMessages.push(`${q.text}: ${q.errorMessage || 'هذا الحقل مطلوب'}`);
        }

        if (control.errors['pattern']) {
          errorMessages.push(`${q.text}: ${q.errorMessage || 'خطأ بالبيانات المدخلة'}`);
        }
      }
    });

    return errorMessages;
  }

  // =================== CMS Content Loading ===================
  private loadCMSContent(): void {
    this.cmsService
      .getSectionStrings('nafath_verification_screen', 'ar')
      .subscribe({
        next: (content) => {
          this.cmsContent = content;
        },
        error: (err) => {
          console.error('Error loading CMS content:', err);
          this.cmsContent = {};
        },
      });
  }
}
