export interface Isubmitplans {
  transactionId: number;
  plans: SelectedPlan[];
  // merchantId: number;
  // totalAmount: number;
  // monthlyPaid: number;
  // months: number;
  // interestRate: number;
  // mobileNumber: string;
}

export interface SelectedPlan {
  itemCode: string;
  months: number;
  downPayment: number;
}
