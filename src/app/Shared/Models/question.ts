export interface QuestionOption {
  optionId: number;
  text: string;
  value: string;
  displayOrder: number;
}

export interface Question {
  questionId: number;
  text: string;
  type: string;
  typeID: number;
  hint: string;
  errorMessage: string;
  inputType: number;
  questionCategory: string;
  questionCategoryID: number;
  isRequired: boolean;
  displayOrder: number;
  options: QuestionOption[];
}
