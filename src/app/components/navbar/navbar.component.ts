import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { ComparisonService } from '../../services/comparison.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {
  categories: any[] = [];
  compareCount = 0;

  constructor(public auth: AuthService, private api: ApiService, private comparisonService: ComparisonService) { }

  ngOnInit() {
    this.loadCategories();
    this.comparisonService.list$.subscribe(list => this.compareCount = list.length);
  }

  loadCategories() {
    this.api.get<any[]>('categories').subscribe({
      next: (data) => this.categories = data || [],
      error: (err) => console.error('Failed to load categories for navbar', err)
    });
  }

  logout() {
    this.auth.logout();
  }

  getDashboardRoute(): string {
    const role = this.auth.getRole();
    switch (role) {
      case 'Admin': return '/admin/dashboard';
      case 'Agent': return '/agent/dashboard';
      case 'Seller': return '/seller/dashboard';
      default: return '/';
    }
  }
}
