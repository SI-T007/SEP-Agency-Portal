import { Component, OnInit } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ListingService } from '../../services/listing.service';
import { ApiService } from '../../services/api.service';
import { SettingsService } from '../../services/settings.service';
import { MortgageCalculatorComponent } from '../mortgage-calculator/mortgage-calculator.component';
import { ImageSliderComponent } from '../shared/image-slider/image-slider.component';
import { AboutUsComponent, FaqComponent, ServicesComponent, TestimonialsComponent } from '../static-pages/static-pages.component';
import { PricingComponent } from '../pricing/pricing.component';
import { ContactComponent } from '../contact/contact.component';
import { ComparisonService } from '../../services/comparison.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule,
    FormsModule,
    MortgageCalculatorComponent,
    ImageSliderComponent,
    AboutUsComponent,
    FaqComponent,
    ServicesComponent,
    TestimonialsComponent,
    PricingComponent,
    ContactComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  featuredListings: any[] = [];
  categories: any[] = [];
  filters: any = { search: '', type: null };

  currencySymbol = '$';

  constructor(
    private listingService: ListingService,
    public api: ApiService,
    private router: Router,
    private settingsService: SettingsService,
    public comparisonService: ComparisonService
  ) { }

  ngOnInit() {
    this.loadFeatured();
    this.loadCategories();
    this.settingsService.settings$.subscribe(s => this.currencySymbol = s.currencySymbol);
  }

  loadFeatured() {
    this.listingService.getFeaturedListings().subscribe({
      next: (data) => {
        // Double safety for public view: filter by status (1 = Approved, 'Approved' = string)
        this.featuredListings = (data || []).filter(l => l.status === 1 || l.status === 'Approved');
      }
    });
  }

  loadCategories() {
    this.api.get<any[]>('categories').subscribe({
      next: (data) => this.categories = data || []
    });
  }

  search() {
    this.router.navigate(['/search'], {
      queryParams: {
        search: this.filters.search,
        type: this.filters.type
      }
    });
  }

  isInCompare(id: number): boolean {
    return this.comparisonService.isInList(id);
  }

  toggleCompare(item: any) {
    const added = this.comparisonService.toggle(item);
    if (added === false && !this.comparisonService.isInList(item.id)) {
      alert('Maximum 3 properties can be compared at once.');
    }
  }
}
