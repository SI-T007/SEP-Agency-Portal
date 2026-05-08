import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';
import { SettingsService } from '../../../services/settings.service';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';

@Component({
   selector: 'app-admin-reports',
   standalone: true,
   imports: [CommonModule, FormsModule, DashboardLayoutComponent, BaseChartDirective],
   providers: [provideCharts(withDefaultRegisterables())],
   template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="reports-container">
        <div class="page-header d-flex justify-content-between align-items-center">
          <div>
            <h1>Financial Reports</h1>
            <p>View and analyze payment transactions</p>
          </div>
          <button class="btn btn-outline-primary" (click)="exportToExcel()">
             <i class="bi bi-download me-2"></i> Export CSV
          </button>
        </div>

        <div class="filter-card card shadow-sm border-0 mb-4 rounded-4">
           <div class="card-body p-4">
              <div class="row g-3 align-items-end">
                 <div class="col-md-4">
                    <label class="form-label fw-bold">Start Date</label>
                    <input type="date" [(ngModel)]="filters.startDate" class="form-control">
                 </div>
                 <div class="col-md-4">
                    <label class="form-label fw-bold">End Date</label>
                    <input type="date" [(ngModel)]="filters.endDate" class="form-control">
                 </div>
                 <div class="col-md-4">
                    <button class="btn btn-primary w-100 rounded-pill shadow-sm py-2 fw-bold" (click)="loadPayments()">
                       <i class="bi bi-filter me-2"></i> Generate Report
                    </button>
                 </div>
              </div>
           </div>
        </div>

        <div class="row g-4 mb-4" *ngIf="payments.length > 0">
           <div class="col-md-3">
              <div class="card border-0 shadow-sm rounded-4 bg-primary text-white p-3 h-100">
                  <div class="small opacity-75">Selected Period Revenue</div>
                  <div class="h2 fw-bold mb-0">{{ totalRevenue | currency:currencySymbol:'symbol':'1.0-0' }}</div>
              </div>
           </div>
           <div class="col-md-3">
              <div class="card border-0 shadow-sm rounded-4 bg-success text-white p-3 h-100">
                  <div class="small opacity-75">Transaction Count</div>
                  <div class="h2 fw-bold mb-0">{{ payments.length }}</div>
              </div>
           </div>
           <div class="col-md-6">
              <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                  <div class="small text-muted mb-2 fw-bold">REVENUE TREND</div>
                  <div style="height: 150px;">
                      <canvas baseChart
                          [data]="lineChartData"
                          [options]="lineChartOptions"
                          [type]="lineChartType">
                      </canvas>
                  </div>
              </div>
           </div>
        </div>

        <div class="row g-4 mb-4" *ngIf="payments.length > 0">
            <div class="col-lg-8">
                <div class="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
                    <div class="small text-muted mb-3 fw-bold">DAILY PERFORMANCE</div>
                    <div style="height: 300px;">
                        <canvas baseChart
                            [data]="lineChartData"
                            [options]="fullLineChartOptions"
                            [type]="lineChartType">
                        </canvas>
                    </div>
                </div>
            </div>
            <div class="col-lg-4">
                <div class="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
                    <div class="small text-muted mb-3 fw-bold">PACKAGE DISTRIBUTION</div>
                    <div style="height: 300px;">
                        <canvas baseChart
                            [data]="pieChartData"
                            [options]="pieChartOptions"
                            [type]="pieChartType">
                        </canvas>
                    </div>
                </div>
            </div>
        </div>

        <div class="card shadow-sm border-0 rounded-4 overflow-hidden">
           <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                 <thead class="table-light">
                    <tr>
                       <th>Transaction ID</th>
                       <th>User</th>
                       <th>Package</th>
                       <th>Amount</th>
                       <th>Method</th>
                       <th>Date</th>
                       <th>Status</th>
                    </tr>
                 </thead>
                 <tbody>
                    <tr *ngFor="let p of payments">
                       <td class="small font-monospace">{{ p.transactionId }}</td>
                       <td>
                          <div class="fw-bold">{{ p.userName }}</div>
                          <div class="small text-muted">{{ p.userEmail }}</div>
                       </td>
                       <td>{{ p.packageName }}</td>
                       <td class="fw-bold text-primary">{{ p.amount | currency:currencySymbol:'symbol':'1.0-0' }}</td>
                       <td>{{ p.paymentMethod }}</td>
                       <td>{{ p.paymentDate | date:'mediumDate' }}</td>
                       <td>
                          <span class="badge bg-success-subtle text-success px-3">{{ p.status }}</span>
                       </td>
                    </tr>
                    <tr *ngIf="payments.length === 0">
                       <td colspan="7" class="text-center py-5 text-muted">
                          <i class="bi bi-inbox display-4 mb-3 d-block"></i>
                          No transactions found for the selected range
                       </td>
                    </tr>
                 </tbody>
              </table>
           </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
   styles: [`
    .reports-container { max-width: 1200px; padding: 1rem; }
    .page-header { margin-bottom: 2rem; }
    .form-control { border-radius: 10px; padding: 0.6rem 1rem; border: 2px solid #e2e8f0; }
    .btn-primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border: none; }
    .table th { font-weight: 700; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 1px; color: #718096; }
  `]
})
export class ReportsComponent implements OnInit {
   menuItems: MenuItem[] = [
      { icon: 'bi-speedometer2', label: 'Dashboard', route: '/admin/dashboard' },
      { icon: 'bi-people', label: 'Users', route: '/admin/users' },
      { icon: 'bi-house-door', label: 'Listings', route: '/admin/listings' },
      { icon: 'bi-tags', label: 'Categories', route: '/admin/categories' },
      { icon: 'bi-geo-alt', label: 'Locations', route: '/admin/locations' },
      { icon: 'bi-credit-card', label: 'Subscriptions', route: '/admin/subscriptions' },
      { icon: 'bi-chat-left-text', label: 'Inbox', route: '/admin/messages' },
      { icon: 'bi-file-earmark-bar-graph', label: 'Reports', route: '/admin/reports' },
      { icon: 'bi-gear', label: 'Settings', route: '/admin/settings' }
   ];

   payments: any[] = [];
   filters = {
      startDate: '',
      endDate: ''
   };
   totalRevenue = 0;
   currencySymbol = '$';

   // Chart Data
   public lineChartData: ChartData<'line'> = {
      labels: [],
      datasets: [{
         data: [],
         label: 'Revenue',
         backgroundColor: 'rgba(102, 126, 234, 0.2)',
         borderColor: '#667eea',
         pointBackgroundColor: '#667eea',
         pointBorderColor: '#fff',
         fill: 'origin',
         tension: 0.4
      }]
   };

   public lineChartOptions: ChartConfiguration['options'] = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
         x: { display: false },
         y: { display: false }
      }
   };

   public fullLineChartOptions: ChartConfiguration['options'] = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top' } }
   };

   public lineChartType: ChartType = 'line';

   public pieChartData: ChartData<'doughnut'> = {
      labels: [],
      datasets: [{
         data: [],
         backgroundColor: ['#667eea', '#764ba2', '#48bb78', '#ed8936', '#f56565'],
         hoverOffset: 4
      }]
   };

   public pieChartOptions: ChartConfiguration['options'] = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' } }
   };

   public pieChartType: ChartType = 'doughnut';

   constructor(
      private api: ApiService,
      private settingsService: SettingsService
   ) { }

   ngOnInit() {
      this.settingsService.settings$.subscribe(s => this.currencySymbol = s.currencySymbol);
      this.loadPayments();
   }

   loadPayments() {
      const params: any = {};
      if (this.filters.startDate) params.startDate = this.filters.startDate;
      if (this.filters.endDate) params.endDate = this.filters.endDate;

      this.api.get<any[]>('subscriptions/payments', params).subscribe({
         next: (data) => {
            this.payments = data;
            this.totalRevenue = data.reduce((sum, p) => sum + p.amount, 0);
            this.processChartData(data);
         },
         error: (err) => console.error('Failed to load payments', err)
      });
   }

   processChartData(payments: any[]) {
      // 1. Process Line Chart (Revenue Trends)
      const revenueByDate: { [key: string]: number } = {};
      payments.forEach(p => {
         const date = new Date(p.paymentDate).toLocaleDateString();
         revenueByDate[date] = (revenueByDate[date] || 0) + p.amount;
      });

      const dates = Object.keys(revenueByDate).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
      this.lineChartData = {
         labels: dates,
         datasets: [{
            ...this.lineChartData.datasets[0],
            data: dates.map(d => revenueByDate[d])
         }]
      };

      // 2. Process Pie Chart (Package Distribution)
      const packageCounts: { [key: string]: number } = {};
      payments.forEach(p => {
         const pkg = p.packageName || 'Unknown';
         packageCounts[pkg] = (packageCounts[pkg] || 0) + 1;
      });

      this.pieChartData = {
         labels: Object.keys(packageCounts),
         datasets: [{
            ...this.pieChartData.datasets[0],
            data: Object.values(packageCounts)
         }]
      };
   }

   exportToExcel() {
      if (this.payments.length === 0) {
         alert('No data available to export');
         return;
      }

      const headers = ['Transaction ID', 'User Name', 'User Email', 'Package', 'Amount', 'Currency', 'Method', 'Date', 'Status'];
      const csvData = this.payments.map(p => [
         p.transactionId,
         p.userName,
         p.userEmail,
         p.packageName,
         p.amount,
         this.currencySymbol,
         p.paymentMethod,
         new Date(p.paymentDate).toLocaleDateString(),
         p.status
      ]);

      let csvContent = headers.join(',') + '\n';
      csvData.forEach(row => {
         csvContent += row.map(val => `"${val}"`).join(',') + '\n';
      });

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      link.setAttribute('href', url);
      link.setAttribute('download', `financial-report-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
   }
}
