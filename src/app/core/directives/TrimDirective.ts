import { Directive, HostListener, Optional } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: 'input[matInput], textarea[matInput]',
  standalone: true
})
export class TrimInputDirective {

  constructor(@Optional() private control: NgControl) {}

  @HostListener('blur')
  onBlur() {
    // 🔹 Prevent error if no form control is attached
    if (!this.control || !this.control.control) return;

    const value = this.control.value;

    if (typeof value === 'string') {
      const trimmed = value.trim().replace(/\s+/g, ' ');
      this.control.control.setValue(trimmed, { emitEvent: false });
    }
  }
}