import { FormControl } from '@angular/forms';

export class CustomValidators {
  static noOnlyWhitespace(control: FormControl) {
    if (!control.value || control.value.length === 0) {
      return null;
    }
    const isWhitespace = (control.value || '').trim().length === 0;
    const isValid = !isWhitespace;
    return isValid ? null : { 'whitespace': true };
  }
}