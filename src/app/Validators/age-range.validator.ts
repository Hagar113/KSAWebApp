import { AbstractControl, ValidationErrors } from '@angular/forms';

  export function ageRangeValidator(minAge: number, maxAge: number) {
    return (control: AbstractControl): ValidationErrors | null => {
    const birthdate = new Date(control.value);
    const today = new Date();

    if (!control.value) return null;

    const ageInMilliseconds = today.getTime() - birthdate.getTime();
    const ageDate = new Date(ageInMilliseconds);

    const age = ageDate.getUTCFullYear() - 1970;
    const months = ageDate.getUTCMonth();
    const days = ageDate.getUTCDate();

    if (
      age < minAge ||
      (age === maxAge && (months > 0 || days > 0)) ||
      age > maxAge
    ) {
      return { ageInvalid: true };
    }

    return null;
  };
}
