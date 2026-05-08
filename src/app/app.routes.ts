import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { ListingDetailComponent } from './components/listing-detail/listing-detail.component';
import { CreateListingComponent } from './components/create-listing/create-listing.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { AgentDashboardComponent } from './components/agent-dashboard/agent-dashboard.component';
import { SellerDashboardComponent } from './components/seller-dashboard/seller-dashboard.component';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';
import { MyListingsComponent } from './components/shared/my-listings/my-listings.component';
import { InquiriesComponent } from './components/shared/inquiries/inquiries.component';
import { SubscriptionComponent } from './components/shared/subscription/subscription.component';
import { ProfileComponent } from './components/shared/profile/profile.component';
import { UserManagementComponent } from './components/admin/user-management/user-management.component';
import { CategoryManagementComponent } from './components/admin/category-management/category-management.component';
import { ListingManagementComponent } from './components/admin/listing-management/listing-management.component';
import { LocationManagementComponent } from './components/admin/location-management/location-management.component';
import { SubscriptionManagementComponent } from './components/admin/subscription-management/subscription-management.component';
import { InquiryManagementComponent } from './components/admin/inquiry-management/inquiry-management.component';
import { ReportsComponent } from './components/admin/reports/reports.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },
    { path: 'search', loadComponent: () => import('./components/advanced-search/advanced-search.component').then(m => m.AdvancedSearchComponent) },
    { path: 'contact', loadComponent: () => import('./components/contact/contact.component').then(m => m.ContactComponent) },
    { path: 'pricing', loadComponent: () => import('./components/pricing/pricing.component').then(m => m.PricingComponent) },
    { path: 'about', loadComponent: () => import('./components/static-pages/static-pages.component').then(m => m.AboutUsComponent) },
    { path: 'faq', loadComponent: () => import('./components/static-pages/static-pages.component').then(m => m.FaqComponent) },
    { path: 'news', loadComponent: () => import('./components/static-pages/static-pages.component').then(m => m.NewsComponent) },
    { path: 'listing/:id', component: ListingDetailComponent },

    // Admin Routes
    {
        path: 'admin',
        canActivate: [roleGuard],
        data: { role: 'Admin' },
        children: [
            { path: 'dashboard', component: AdminDashboardComponent },
            { path: 'users', component: UserManagementComponent },
            { path: 'listings', component: ListingManagementComponent },
            { path: 'categories', component: CategoryManagementComponent },
            { path: 'locations', component: LocationManagementComponent },
            { path: 'subscriptions', component: SubscriptionManagementComponent },
            { path: 'messages', loadComponent: () => import('./components/admin/messages/messages.component').then(m => m.MessagesComponent) },
            { path: 'settings', loadComponent: () => import('./components/admin/settings/settings.component').then(m => m.SettingsComponent) },
            { path: 'inquiries', redirectTo: 'messages', pathMatch: 'full' },
            { path: 'contact-submissions', redirectTo: 'messages', pathMatch: 'full' },
            { path: 'reports', component: ReportsComponent },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },

    // Agent Routes
    {
        path: 'agent',
        canActivate: [roleGuard],
        data: { role: 'Agent' },
        children: [
            { path: 'dashboard', component: AgentDashboardComponent },
            { path: 'listings', component: MyListingsComponent },
            { path: 'create-listing', component: CreateListingComponent },
            { path: 'edit-listing/:id', component: CreateListingComponent },
            { path: 'inquiries', component: InquiriesComponent },
            { path: 'subscription', component: SubscriptionComponent },
            { path: 'payment', loadComponent: () => import('./components/shared/payment/payment.component').then(m => m.PaymentComponent) },
            { path: 'profile', component: ProfileComponent },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },

    // Seller Routes
    {
        path: 'seller',
        canActivate: [roleGuard],
        data: { role: 'Seller' },
        children: [
            { path: 'dashboard', component: SellerDashboardComponent },
            { path: 'listings', component: MyListingsComponent },
            { path: 'create-listing', component: CreateListingComponent },
            { path: 'edit-listing/:id', component: CreateListingComponent },
            { path: 'inquiries', component: InquiriesComponent },
            { path: 'subscription', component: SubscriptionComponent },
            { path: 'payment', loadComponent: () => import('./components/shared/payment/payment.component').then(m => m.PaymentComponent) },
            { path: 'profile', component: ProfileComponent },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },

    // Protected Routes
    { path: 'create-listing', component: CreateListingComponent, canActivate: [authGuard] },
    { path: 'compare', loadComponent: () => import('./components/compare/compare.component').then(m => m.CompareComponent) },

    { path: '**', redirectTo: '' }
];
