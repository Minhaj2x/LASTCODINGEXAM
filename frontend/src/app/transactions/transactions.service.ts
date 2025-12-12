import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class TransactionsService {
  private apiUrl = 'http://localhost:5001/api/transactions';

  constructor(private http: HttpClient) {}

  private getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    };
  }

  getTransactions() {
    return this.http.get<any[]>(
      this.apiUrl,
      this.getAuthHeaders()
    );
  }

  createTransaction(data: {
    title: string;
    amount: number;
    type: string;
  }) {
    return this.http.post<any>(
      this.apiUrl,
      data,
      this.getAuthHeaders()
    );
  }

  updateTransaction(
    id: string,
    data: { title: string; amount: number; type: string }
  ) {
    return this.http.put<any>(
      `${this.apiUrl}/${id}`,
      data,
      this.getAuthHeaders()
    );
  }

  deleteTransaction(id: string) {
    return this.http.delete(
      `${this.apiUrl}/${id}`,
      this.getAuthHeaders()
    );
  }
}
