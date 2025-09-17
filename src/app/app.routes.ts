import { Routes } from '@angular/router';
import { RegisterComponent } from './Auth/register/register.component';
import { TermsAndConditionsComponent } from './Features/Components/terms-and-conditions/terms-and-conditions.component';
import { MenuComponent } from './Features/Components/menu/menu.component';
import { MyInstallmentsComponent } from './Features/Components/my-installments/my-installments.component';
import { InstallmentPaymentComponent } from './Features/Components/installment-payment/installment-payment.component';
import { PurchasesComponent } from './Features/Components/purchases/purchases.component';
import { RequestDetailsComponent } from './Features/Components/request-details/request-details.component';
import { CouponApprovalComponent } from './Features/Components/coupon-approval/coupon-approval.component';
import { InstallmentPlansComponent } from './Features/Components/installment-plans/installment-plans.component';
import { PlansComponent } from './Features/E-Commerce/plans/plans.component';
import { RejectedRequestComponent } from './Features/Components/rejected-request/rejected-request.component';
import { SuccessRequestComponent } from './Features/Components/success-request/success-request.component';
import { ConfirmRequestComponent } from './Features/E-Commerce/confirm-request/confirm-request.component';
import { JarirRedirectComponent } from './Features/E-Commerce/jarir-redirect/jarir-redirect.component';
import { PaymentMethodComponent } from './Features/E-Commerce/payment-method/payment-method.component';
import { PurchaseConfirmationComponent } from './Features/E-Commerce/purchase-confirmation/purchase-confirmation.component';
import { PurchaseAndPickupSuccessComponent } from './Features/Components/purchase-and-pickup-success/purchase-and-pickup-success.component';
import { LayoutComponent } from './Shared/layout/layout.component';
import { VerificationCodeComponent } from './Features/Components/verification-code/verification-code.component';
import { PersonlInfoComponent } from './Features/Components/personl-info/personl-info.component';
import { ECommerce } from './Features/E-Commerce/e-commerce/e-commerce';
import { LoginComponent } from './Auth/login/login.component';
import { CreatePasswordComponent } from './Auth/create-password/create-password.component';
import { HomePageComponent } from './Features/Components/home-page/home-page.component';
import { HowToInstallmentComponent } from './Features/Components/how-to-installment/how-to-installment.component';
import { ConfirmPinComponent } from './Auth/confirm-pin/confirm-pin.component';
import { ForgetPasswordComponent } from './Auth/forget-password/forget-password.component';
import { CustomerQuestionnaireComponent } from './Features/Components/customer-questionnaire/customer-questionnaire.component';
import { FinanceConfirmationCallComponent } from './Features/Components/finance-confirmation-call/finance-confirmation-call.component';
import { InstallmentCalculatorComponent } from './Features/Components/installment-calculator/installment-calculator.component';
import { ContractSignatureComponent } from './Features/Components/contract-signature/contract-signature.component';
import { InstallmentItemPlansComponent } from './Features/Components/Installments/InstallmentComponents/installment-item-plans/installment-item-plans.component';
import { ConfirmTransactionComponent } from './Features/Components/confirm-transaction/confirm-transaction.component';
import { PaymentComponent } from './Features/Components/payment/payment.component';
import { PlanCalculaterComponent } from './Features/Components/plan-calculater/plan-calculater.component';
import { authorizeGuard } from './Shared/Guards/authorize-guard';
import { unAuthGuardGuard } from './Shared/Guards/un-auth-guard-guard';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: 'Register', pathMatch: 'full' }, 
      { path: 'login', component:LoginComponent, canActivate:[authorizeGuard]},

      { path: 'Register', component: RegisterComponent, canActivate:[authorizeGuard]},
      { path: 'TermsAndConditions', component: TermsAndConditionsComponent, canActivate:[authorizeGuard]},
      { path: 'CreatePassword', component: CreatePasswordComponent ,canActivate:[authorizeGuard]},
      { path: 'confirmPin', component: ConfirmPinComponent,canActivate:[authorizeGuard]},
      { path: 'ForgetPassword', component: ForgetPasswordComponent ,canActivate:[authorizeGuard]},
      { path: 'CustomerQuestionnaire', component: CustomerQuestionnaireComponent ,canActivate:[authorizeGuard]},

      { path: 'HomePage', component: HomePageComponent },// canActivate:[authorizeGuard]},
      { path: 'HowToInstallment', component: HowToInstallmentComponent },


      { path: 'Menu', component: MenuComponent },
      { path: 'MyInstallment', component: MyInstallmentsComponent },
      { path: 'InstallmentPayment', component: InstallmentPaymentComponent },
      { path: 'Purchases', component: PurchasesComponent },
      { path: 'RequestDetails', component: RequestDetailsComponent },
      { path: 'CouponApproval', component: CouponApprovalComponent },
      { path: 'InstallmentPlans', component: InstallmentPlansComponent }, //not yet
      { path: 'RejectedRequest', component: RejectedRequestComponent },
      { path: 'SuccessRequest', component: SuccessRequestComponent },
      {
        path: 'PurchaseAndPickupSuccess',
        component: PurchaseAndPickupSuccessComponent,
      },
      { path: 'VerificationCode', component: VerificationCodeComponent },
      { path: 'PersonlInfo', component: PersonlInfoComponent },
      { path: 'FinanceConfirmationCall', component: FinanceConfirmationCallComponent },
      { path: 'InstallmentCalculator', component: InstallmentCalculatorComponent },
      { path: 'ContractSignature', component: ContractSignatureComponent },
      { path: 'InstallmentItemPlans', component: InstallmentItemPlansComponent },
      { path: 'ConfirmTransaction', component: ConfirmTransactionComponent },
      { path: 'Payment', component: PaymentComponent },
      { path: 'PlanCalculater', component: PlanCalculaterComponent },

      //======================== e-commerce==============================//
      { path: 'Plans', component: PlansComponent },
      { path: 'ConfirmRequest', component: ConfirmRequestComponent },
      { path: 'JarirRedirect', component: JarirRedirectComponent },
      { path: 'PaymentMethod', component: PaymentMethodComponent },
      {
        path: 'PurchaseConfirmation',
        component: PurchaseConfirmationComponent,
      },

      { path: 'process', component: ECommerce },
    ],
  },
];
