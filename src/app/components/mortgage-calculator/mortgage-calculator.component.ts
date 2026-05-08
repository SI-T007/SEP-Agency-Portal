import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-mortgage-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="calculator-container p-4 rounded-4 shadow bg-white">
      <h3 class="fw-bold mb-4 text-primary"><i class="bi bi-calculator me-2"></i>Mortgage Calculator</h3>
      
      <div class="mb-3">
        <label class="form-label small fw-bold text-muted">PROPERTY PRICE ($)</label>
        <div class="input-group">
          <span class="input-group-text">$</span>
          <input type="number" class="form-control" [(ngModel)]="price" (input)="calculate()">
        </div>
      </div>

      <div class="mb-3">
        <label class="form-label small fw-bold text-muted">DOWN PAYMENT ($)</label>
        <div class="input-group">
          <span class="input-group-text">$</span>
          <input type="number" class="form-control" [(ngModel)]="downPayment" (input)="calculate()">
        </div>
        <div class="text-end small text-primary mt-1">{{ (downPayment/price)*100 | number:'1.0-1' }}% of price</div>
      </div>

      <div class="row mb-3">
        <div class="col-6">
          <label class="form-label small fw-bold text-muted">INTEREST RATE (%)</label>
          <div class="input-group">
            <input type="number" step="0.1" class="form-control" [(ngModel)]="interestRate" (input)="calculate()">
            <span class="input-group-text">%</span>
          </div>
        </div>
        <div class="col-6">
          <label class="form-label small fw-bold text-muted">LOAN TERM (YEARS)</label>
          <select class="form-select" [(ngModel)]="loanTerm" (change)="calculate()">
            <option [ngValue]="10">10 Years</option>
            <option [ngValue]="15">15 Years</option>
            <option [ngValue]="20">20 Years</option>
            <option [ngValue]="25">25 Years</option>
            <option [ngValue]="30">30 Years</option>
          </select>
        </div>
      </div>

      <div class="result-box mt-4 p-4 rounded-4 text-center">
        <div class="text-muted small fw-bold mb-1">ESTIMATED MONTHLY PAYMENT</div>
        <div class="h2 fw-bold text-primary mb-0">{{ monthlyPayment | currency }}</div>
      </div>

      <div class="mt-4 pt-4 border-top">
        <div class="d-flex justify-content-between mb-2">
          <span class="text-muted">Total Principal:</span>
          <span class="fw-bold">{{ price - downPayment | currency }}</span>
        </div>
        <div class="d-flex justify-content-between">
          <span class="text-muted">Total Interest:</span>
          <span class="fw-bold">{{ totalInterest | currency }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .calculator-container {
      border: 1px solid #edf2f7;
    }
    .form-control, .form-select {
        border: 2px solid #edf2f7;
        padding: 0.6rem 1rem;
        border-radius: 10px;
    }
    .form-control:focus, .form-select:focus {
        border-color: #667eea;
        box-shadow: none;
    }
    .result-box {
      background: #f8faff;
      border: 2px dashed #667eea;
    }
    .input-group-text {
        background: #f8faff;
        border: 2px solid #edf2f7;
        border-right: none;
        color: #718096;
    }
  `]
})
export class MortgageCalculatorComponent {
  private _price: number = 250000;

  @Input()
  set initialPrice(value: number | undefined) {
    if (value) {
      this._price = value;
      this.calculate();
    }
  }

  get price(): number {
    return this._price;
  }

  set price(value: number) {
    this._price = value;
  }

  downPayment: number = 50000;
  interestRate: number = 3.5;
  loanTerm: number = 30;
  monthlyPayment: number = 0;
  totalInterest: number = 0;

  constructor() {
    this.calculate();
  }

  calculate() {
    const loanAmount = this.price - this.downPayment;
    if (loanAmount <= 0) {
      this.monthlyPayment = 0;
      this.totalInterest = 0;
      return;
    }

    const monthlyInterest = (this.interestRate / 100) / 12;
    const numberOfPayments = this.loanTerm * 12;

    if (monthlyInterest === 0) {
      this.monthlyPayment = loanAmount / numberOfPayments;
    } else {
      this.monthlyPayment = (loanAmount * monthlyInterest * Math.pow(1 + monthlyInterest, numberOfPayments)) / (Math.pow(1 + monthlyInterest, numberOfPayments) - 1);
    }

    this.totalInterest = (this.monthlyPayment * numberOfPayments) - loanAmount;
  }
}
