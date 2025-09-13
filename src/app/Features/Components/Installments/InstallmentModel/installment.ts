export interface Plan {
  months: number;
  monthlyPaid: number;
  promo?: boolean;
  promoMessage?: string;
}

export interface Item {
  itemName: string;
  itemCode: string;
  minDownPayment: number;
  maxDownPayment: number;
  installmentAmount: number;
  downPayment?: number; // ⬅️ علشان تربطيه بالـ ngModel
  plans: Plan[];
}

export interface TransactionResponse {
  transactionId: number;
  limit: number;
  dbr: number;
  minDownPayment?: number; // ⬅️ موجود لو Multi-items
  items: Item[];
}

export interface SelectedChoice {
  itemIndex: number;
  itemName: string;
  itemCode: string;
  plan: Plan;
  downPayment?: number;
  installmentAmount: number;
}

export interface SelectedChoice {
  itemIndex: number;
  itemName: string;
  plan: Plan;
  downPayment?: number; // ⬅️ اختياري
}
