import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

export interface MenuItem {
    icon: string;
    label: string;
    route: string;
}

@Component({
    selector: 'app-dashboard-layout',
    standalone: true,
    imports: [CommonModule, RouterLink, RouterLinkActive],
    template: `
    <div class="dashboard-container">
      <!-- Sidebar -->
      <aside class="sidebar" [class.collapsed]="sidebarCollapsed">
        <div class="sidebar-header">
          <div class="logo">
            <i class="bi bi-building"></i>
            <span *ngIf="!sidebarCollapsed">Realtors Portal</span>
          </div>
          <button class="toggle-btn" (click)="toggleSidebar()">
            <i class="bi" [class.bi-list]="sidebarCollapsed" [class.bi-x]="!sidebarCollapsed"></i>
          </button>
        </div>

        <nav class="sidebar-nav">
          <a *ngFor="let item of menuItems" 
             [routerLink]="item.route" 
             routerLinkActive="active"
             class="nav-item">
            <i class="bi" [class]="item.icon"></i>
            <span *ngIf="!sidebarCollapsed">{{ item.label }}</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <button class="logout-btn" (click)="logout()">
            <i class="bi bi-box-arrow-right"></i>
            <span *ngIf="!sidebarCollapsed">Logout</span>
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="main-content">
        <ng-content></ng-content>
      </main>
    </div>
  `,
    styles: [`
    .dashboard-container {
      display: flex;
      min-height: 100vh;
      background: #f7fafc;
    }

    .sidebar {
      width: 260px;
      background: linear-gradient(180deg, #1a202c 0%, #2d3748 100%);
      color: white;
      display: flex;
      flex-direction: column;
      transition: width 0.3s ease;
      position: fixed;
      height: 100vh;
      z-index: 1000;
      box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
    }

    .sidebar.collapsed {
      width: 70px;
    }

    .sidebar-header {
      padding: 1.5rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 1.25rem;
      font-weight: 700;
    }

    .logo i {
      font-size: 1.5rem;
      color: #4299e1;
    }

    .toggle-btn {
      background: rgba(255, 255, 255, 0.1);
      border: none;
      color: white;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
    }

    .toggle-btn:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    .sidebar-nav {
      flex: 1;
      padding: 1rem 0;
      overflow-y: auto;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.875rem 1.5rem;
      color: #cbd5e0;
      text-decoration: none;
      transition: all 0.3s ease;
      position: relative;
    }

    .nav-item i {
      font-size: 1.25rem;
      min-width: 24px;
    }

    .nav-item:hover {
      background: rgba(255, 255, 255, 0.1);
      color: white;
    }

    .nav-item.active {
      background: rgba(66, 153, 225, 0.2);
      color: #4299e1;
      border-left: 3px solid #4299e1;
    }

    .sidebar-footer {
      padding: 1rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .logout-btn {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.875rem 1rem;
      background: rgba(245, 101, 101, 0.2);
      border: none;
      color: #fc8181;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 0.95rem;
    }

    .logout-btn:hover {
      background: rgba(245, 101, 101, 0.3);
      color: #f56565;
    }

    .logout-btn i {
      font-size: 1.25rem;
    }

    .main-content {
      flex: 1;
      margin-left: 260px;
      padding: 2rem;
      transition: margin-left 0.3s ease;
    }

    .sidebar.collapsed ~ .main-content {
      margin-left: 70px;
    }

    @media (max-width: 768px) {
      .sidebar {
        transform: translateX(-100%);
      }

      .sidebar:not(.collapsed) {
        transform: translateX(0);
      }

      .main-content {
        margin-left: 0;
      }

      .sidebar.collapsed ~ .main-content {
        margin-left: 0;
      }
    }
  `]
})
export class DashboardLayoutComponent {
    @Input() menuItems: MenuItem[] = [];
    sidebarCollapsed = false;

    constructor(private authService: AuthService) { }

    toggleSidebar() {
        this.sidebarCollapsed = !this.sidebarCollapsed;
    }

    logout() {
        this.authService.logout();
    }
}
