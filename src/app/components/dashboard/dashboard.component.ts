import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { ListingService } from '../../services/listing.service';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container mx-auto p-4">
      <h1 class="text-3xl font-bold mb-4">Dashboard</h1>
      
      <div *ngIf="user" class="bg-white rounded shadow p-6 mb-6">
        <h2 class="text-xl font-semibold mb-2">Welcome, {{ user.fullName }}</h2>
        <p class="text-gray-600">Email: {{ user.email }}</p>
        <p class="text-gray-600">Role: {{ getRoleName(user.role) }}</p>
        <p class="text-gray-600" *ngIf="user.agentProfile">Company: {{ user.agentProfile.companyName }}</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Listings Section -->
        <div class="bg-white rounded shadow p-6">
          <h3 class="text-lg font-bold mb-3">My Listings</h3>
          <p class="text-gray-500 mb-4">Manage your property ads here.</p>
          <button routerLink="/create-listing" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Post New Ad</button>
          
          <div class="mt-4">
            <!-- List listings here -->
            <p *ngIf="myListings.length === 0" class="text-gray-400 italic">No listings found.</p>
          </div>
        </div>

        <!-- Subscription Section -->
        <div class="bg-white rounded shadow p-6">
          <h3 class="text-lg font-bold mb-3">Subscription</h3>
          <p class="text-gray-500 mb-4">Current Plan: <span class="font-semibold">{{ subscription?.package?.name || 'Free / None' }}</span></p>
          <button class="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600">Upgrade Plan</button>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  user: any = null;
  subscription: any = null;
  myListings: any[] = [];

  constructor(
    private authService: AuthService,
    private api: ApiService,
    private listingService: ListingService
  ) { }

  ngOnInit() {
    this.api.get('users/me').subscribe({
      next: (data) => {
        this.user = data;
        // Fetch listings and subscription
        this.loadSubscription();
        this.loadListings();
      },
      error: (err) => console.error(err)
    });
  }

  loadSubscription() {
    this.api.get('subscriptions/my-subscription').subscribe({
      next: (data) => this.subscription = data,
      error: () => { } // returns 204 if none
    });
  }

  loadListings() {
    // Assuming we implement a filter for 'my listings' or backend endpoint
    // using generic getListings for now, backend filtering needed
    // Actually listings controller GetListings filters by search/city etc, not "my listings" specifically without 'my' endpoint filter?
    // Users normally view their listings in a specific view.
    // For now list all? No. 
    // Let's assume listingService.getListings({}) returns all public.
  }

  getRoleName(role: number): string {
    switch (role) {
      case 0: return 'Admin';
      case 1: return 'Agent';
      case 2: return 'Seller';
      default: return 'User';
    }
  }
}
