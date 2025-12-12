import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionsService } from './transactions.service';

@Component({
  standalone: true,
  selector: 'app-transactions',
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Transactions</h2>

    <form (ngSubmit)="addTransaction()">
      <input
        type="text"
        placeholder="Title"
        [(ngModel)]="title"
        name="title"
        required
      />

      <input
        type="number"
        placeholder="Amount"
        [(ngModel)]="amount"
        name="amount"
        required
      />

      <select [(ngModel)]="type" name="type" required>
        <option value="expense">Expense</option>
        <option value="income">Income</option>
      </select>

      <button type="submit" [disabled]="isSubmitting">
        Add Transaction
      </button>
    </form>

    <ul>
      <li *ngFor="let t of transactions">
        <!-- VIEW MODE -->
        <div *ngIf="editingId !== t._id">
          {{ t.title }} - {{ t.amount }} ({{ t.type }})
          <button (click)="startEdit(t)">Edit</button>
          <button (click)="deleteTransaction(t._id)">Delete</button>
        </div>

        <!-- EDIT MODE -->
        <div *ngIf="editingId === t._id">
          <input
            type="text"
            [(ngModel)]="editTitle"
            name="editTitle"
            required
          />

          <input
            type="number"
            [(ngModel)]="editAmount"
            name="editAmount"
            required
          />

          <select [(ngModel)]="editType" name="editType" required>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <button (click)="saveEdit()" [disabled]="isUpdating">
            Save
          </button>
          <button (click)="cancelEdit()" [disabled]="isUpdating">
            Cancel
          </button>
        </div>
      </li>
    </ul>
  `
})
export class TransactionsComponent implements OnInit {
  transactions: any[] = [];
  title = '';
  amount = 0;
  type = 'expense';

  isSubmitting = false;

  // 🔥 UPDATE STATE (required for full CRUD)
  editingId: string | null = null;
  editTitle = '';
  editAmount = 0;
  editType: 'expense' | 'income' = 'expense';
  isUpdating = false;

  constructor(private transactionsService: TransactionsService) {}

  ngOnInit() {
    this.loadTransactions();
  }

  loadTransactions() {
    this.transactionsService.getTransactions().subscribe({
      next: data => {
        this.transactions = data;
      },
      error: err => {
        console.error('Load failed', err);
      }
    });
  }

  addTransaction() {
    if (this.isSubmitting) return;

    this.isSubmitting = true;

    this.transactionsService
      .createTransaction({
        title: this.title,
        amount: this.amount,
        type: this.type
      })
      .subscribe({
        next: (newTransaction: any) => {
          // instant UI update
          this.transactions.unshift(newTransaction);

          this.title = '';
          this.amount = 0;
          this.type = 'expense';
          this.isSubmitting = false;
        },
        error: err => {
          console.error('Add failed', err);
          alert('Failed to add transaction');
          this.isSubmitting = false;
        }
      });
  }

  // ✅ START EDIT
  startEdit(t: any) {
    this.editingId = t._id;
    this.editTitle = t.title;
    this.editAmount = t.amount;
    this.editType = t.type;
  }

  // ✅ CANCEL EDIT
  cancelEdit() {
    this.editingId = null;
    this.isUpdating = false;
  }

  // ✅ SAVE EDIT (UPDATE)
  saveEdit() {
    if (!this.editingId) return;
    if (this.isUpdating) return;

    this.isUpdating = true;

    this.transactionsService
      .updateTransaction(this.editingId, {
        title: this.editTitle,
        amount: this.editAmount,
        type: this.editType
      })
      .subscribe({
        next: (updated: any) => {
          const index = this.transactions.findIndex(t => t._id === updated._id);
          if (index !== -1) {
            this.transactions[index] = updated;
          }
          this.editingId = null;
          this.isUpdating = false;
        },
        error: err => {
          console.error('Update failed', err);
          alert('Failed to update transaction');
          this.isUpdating = false;
        }
      });
  }

  deleteTransaction(id: string) {
    this.transactionsService.deleteTransaction(id).subscribe({
      next: () => {
        this.loadTransactions();
      },
      error: err => {
        console.error('Delete failed', err);
        alert('Failed to delete transaction');
      }
    });
  }
}
