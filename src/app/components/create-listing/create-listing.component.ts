import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ListingService } from '../../services/listing.service';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { DashboardLayoutComponent, MenuItem } from '../dashboard-layout/dashboard-layout.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-create-listing',
  standalone: true,
  imports: [CommonModule, FormsModule, DashboardLayoutComponent],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="page-header">
          <h1>{{ isEditMode ? 'Edit Property' : 'Post a New Property' }}</h1>
          <p>{{ isEditMode ? 'Update the details of your property' : 'Fill in the details below to list your property' }}</p>
        </div>
      
        <form (ngSubmit)="onSubmit()" #listingForm="ngForm" class="listing-form">
          <div class="form-card">
            <h3>Basic Information</h3>
            <div class="form-row">
              <div class="form-group">
                <label>Property Title</label>
                <input [(ngModel)]="model.title" name="title" type="text" class="form-input" 
                       placeholder="e.g., Modern 3BR Family Home" required #titleRef="ngModel"
                       [class.is-invalid]="titleRef.invalid && titleRef.touched">
                <div *ngIf="titleRef.invalid && titleRef.touched" class="text-danger small mt-1">Title is required</div>
              </div>
              <div class="form-group">
                <label>Category</label>
                <select [(ngModel)]="model.categoryId" name="categoryId" class="form-input" required #catRef="ngModel"
                        [class.is-invalid]="catRef.invalid && catRef.touched">
                  <option [ngValue]="null">Select Category</option>
                  <option *ngFor="let cat of categories" [ngValue]="cat.id">{{ cat.name }}</option>
                </select>
                <div *ngIf="catRef.invalid && catRef.touched" class="text-danger small mt-1">Category is required</div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Price ($)</label>
                <input [(ngModel)]="model.price" name="price" type="number" class="form-input" 
                       placeholder="450000" required min="1" #priceRef="ngModel"
                       [class.is-invalid]="priceRef.invalid && priceRef.touched">
                <div *ngIf="priceRef.invalid && priceRef.touched" class="text-danger small mt-1">
                  <span *ngIf="priceRef.errors?.['required']">Price is required</span>
                  <span *ngIf="priceRef.errors?.['min']">Price must be greater than 0</span>
                </div>
              </div>
              <div class="form-group">
                <label>Listing Type</label>
                <select [(ngModel)]="model.type" name="type" class="form-input" required #typeRef="ngModel">
                  <option [ngValue]="0">Buy</option>
                  <option [ngValue]="1">Sell</option>
                  <option [ngValue]="2">Rent</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Description</label>
              <textarea [(ngModel)]="model.description" name="description" rows="4" class="form-input" 
                        placeholder="Describe your property..." required minlength="10" #descRef="ngModel"
                        [class.is-invalid]="descRef.invalid && descRef.touched"></textarea>
              <div *ngIf="descRef.invalid && descRef.touched" class="text-danger small mt-1">
                <span *ngIf="descRef.errors?.['required']">Description is required</span>
                <span *ngIf="descRef.errors?.['minlength']">Minimum 10 characters required</span>
              </div>
            </div>
          </div>

          <div class="form-card">
            <h3>Location</h3>
            <div class="form-row">
              <div class="form-group">
                <label>Country</label>
                <select [(ngModel)]="model.countryId" name="countryId" (change)="onCountryChange()" 
                        class="form-input" required #countryRef="ngModel" [class.is-invalid]="countryRef.invalid && countryRef.touched">
                  <option [ngValue]="null">Select Country</option>
                  <option *ngFor="let c of countries" [ngValue]="c.id">{{ c.name }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Region</label>
                <select [(ngModel)]="model.regionId" name="regionId" (change)="onRegionChange()" 
                        class="form-input" [disabled]="!regions.length" required #regionRef="ngModel" [class.is-invalid]="regionRef.invalid && regionRef.touched">
                  <option [ngValue]="null">Select Region</option>
                  <option *ngFor="let r of regions" [ngValue]="r.id">{{ r.name }}</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>City</label>
                <select [(ngModel)]="model.cityId" name="cityId" (change)="onCityChange()" 
                        class="form-input" [disabled]="!cities.length" required #cityRef="ngModel" [class.is-invalid]="cityRef.invalid && cityRef.touched">
                  <option [ngValue]="null">Select City</option>
                  <option *ngFor="let c of cities" [ngValue]="c.id">{{ c.name }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Area</label>
                <select [(ngModel)]="model.areaId" name="areaId" class="form-input" [disabled]="!areas.length" 
                        required #areaRef="ngModel" [class.is-invalid]="areaRef.invalid && areaRef.touched">
                  <option [ngValue]="null">Select Area</option>
                  <option *ngFor="let a of areas" [ngValue]="a.id">{{ a.name }}</option>
                </select>
              </div>
            </div>
            <div *ngIf="(countryRef.invalid || regionRef.invalid || cityRef.invalid || areaRef.invalid) && (countryRef.touched || regionRef.touched || cityRef.touched || areaRef.touched)"
                 class="text-danger small mt-n2 mb-3">Please complete the full location selection</div>
          </div>

          <div class="form-card">
            <h3>Property Images</h3>
            <div class="upload-area" [class.has-images]="model.images.length > 0">
              <input type="file" (change)="onFilesSelected($event)" accept="image/*" id="fileInput" class="file-input" multiple>
              <label for="fileInput" class="upload-label">
                <i class="bi bi-cloud-upload"></i>
                <span>{{ model.images.length > 0 ? 'Add more images' : 'Click to upload images' }}</span>
              </label>
              
              <div class="image-previews" *ngIf="model.images.length > 0">
                <div class="preview-item" *ngFor="let img of model.images; let i = index">
                  <img [src]="img.ThumbnailUrl || img.ImageUrl" alt="Preview">
                  <div class="preview-actions">
                    <button type="button" class="btn-remove" (click)="removeImage(i)">
                      <i class="bi bi-trash"></i>
                    </button>
                    <span class="primary-badge" *ngIf="img.IsPrimary">Primary</span>
                    <button type="button" class="btn-make-primary" *ngIf="!img.IsPrimary" (click)="setPrimary(i)">
                      Set Primary
                    </button>
                  </div>
                </div>
              </div>

              <div *ngIf="isUploading" class="upload-loading">
                <div class="spinner-sm"></div>
                <span>Uploading and resizing...</span>
              </div>
              <div *ngIf="uploadError" class="error-text">{{ uploadError }}</div>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" (click)="goBack()" class="btn-secondary">Cancel</button>
            <button type="submit" [disabled]="!listingForm.valid || isSubmitting || model.images.length === 0" class="btn-primary">
              <i class="bi" [class.bi-check-circle]="!isSubmitting" [class.bi-hourglass-split]="isSubmitting"></i>
              {{ isSubmitting ? (isEditMode ? 'Updating...' : 'Posting...') : (isEditMode ? 'Update Listing' : 'Post Listing') }}
            </button>
          </div>
          <div *ngIf="model.images.length === 0 && listingForm.touched" class="text-danger small text-end mt-2">
            At least one property image is required
          </div>
        </form>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .page-container { max-width: 900px; padding: 2rem; }
    .page-header { margin-bottom: 2rem; }
    .page-header h1 { font-size: 2rem; font-weight: 700; color: #1a202c; margin-bottom: 0.5rem; }
    .page-header p { color: #718096; }
    .listing-form { display: flex; flex-direction: column; gap: 1.5rem; }
    .form-card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); }
    .form-card h3 { font-size: 1.25rem; font-weight: 600; color: #1a202c; margin-bottom: 1.5rem; padding-bottom: 0.75rem; border-bottom: 2px solid #e2e8f0; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group { margin-bottom: 1.5rem; }
    .form-group label { display: block; font-weight: 600; color: #2d3748; margin-bottom: 0.5rem; font-size: 0.9rem; }
    .form-input { width: 100%; padding: 0.75rem; border: 2px solid #e2e8f0; border-radius: 8px; font-size: 1rem; transition: all 0.3s ease; }
    .form-input:focus { outline: none; border-color: #667eea; box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1); }
    .form-input:disabled { background: #f7fafc; cursor: not-allowed; }
    .upload-area { padding: 2rem; border: 2px dashed #cbd5e0; border-radius: 12px; background: #f7fafc; min-height: 200px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; }
    .upload-area.has-images { border-style: solid; border-color: #667eea; background: white; }
    .file-input { display: none; }
    .upload-label { display: inline-flex; flex-direction: column; align-items: center; gap: 0.5rem; cursor: pointer; color: #667eea; font-weight: 600; padding: 1rem; border-radius: 8px; transition: background 0.3s; }
    .upload-label:hover { background: rgba(102, 126, 234, 0.05); }
    .upload-label i { font-size: 2.5rem; }
    
    .image-previews { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 1rem; width: 100%; margin-top: 1rem; }
    .preview-item { position: relative; border-radius: 8px; overflow: hidden; aspect-ratio: 1; border: 2px solid #edf2f7; }
    .preview-item img { width: 100%; height: 100%; object-fit: cover; }
    .preview-actions { position: absolute; inset: 0; background: rgba(0,0,0,0.5); display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s; gap: 0.5rem; }
    .preview-item:hover .preview-actions { opacity: 1; }
    
    .btn-remove { background: #fee2e2; color: #ef4444; border: none; padding: 0.4rem; border-radius: 50%; cursor: pointer; }
    .btn-make-primary { background: white; color: #1a202c; border: none; padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; cursor: pointer; }
    .primary-badge { background: #10b981; color: white; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 700; }
    
    .upload-loading { display: flex; align-items: center; gap: 0.5rem; color: #667eea; font-weight: 600; }
    .spinner-sm { width: 1.5rem; height: 1.5rem; border: 3px solid rgba(102, 126, 234, 0.2); border-top-color: #667eea; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360px); } }

    .error-text { color: #ef4444; margin-top: 0.5rem; }
    .form-actions { display: flex; gap: 1rem; justify-content: flex-end; }
    .btn-primary, .btn-secondary { padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s ease; }
    .btn-primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; }
    .btn-primary:hover:not(:disabled) { transform: translateY(-2px); }
    .btn-primary:disabled { background: #cbd5e0; cursor: not-allowed; }
    .btn-secondary { background: #e2e8f0; color: #4a5568; border: none; }
    @media (max-width: 768px) {
      .form-row { grid-template-columns: 1fr; }
      .page-container { padding: 1rem; }
      .form-card { padding: 1.5rem; }
    }
  `]
})
export class CreateListingComponent implements OnInit {
  menuItems: MenuItem[] = [];
  userRole: string | null = null;

  model: any = {
    title: '',
    description: '',
    price: null,
    type: 1,
    categoryId: null,
    countryId: null,
    regionId: null,
    cityId: null,
    areaId: null,
    images: []
  };

  categories: any[] = [];
  countries: any[] = [];
  regions: any[] = [];
  cities: any[] = [];
  areas: any[] = [];

  isUploading = false;
  uploadError: string | null = null;
  isEditMode = false;
  listingId: number | null = null;
  isSubmitting = false;

  constructor(
    private listingService: ListingService,
    private api: ApiService,
    private router: Router,
    private authService: AuthService,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.userRole = this.authService.getRole();
    this.setMenuItems();
    this.loadCountries();
    this.loadCategories();

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.listingId = +params['id'];
        this.loadListing(this.listingId);
      }
    });
  }

  loadListing(id: number) {
    this.listingService.getListing(id).subscribe({
      next: (data) => {
        this.model = {
          id: data.id,
          title: data.title,
          description: data.description,
          price: data.price,
          type: data.type,
          categoryId: data.categoryId,
          countryId: data.countryId,
          regionId: data.regionId,
          cityId: data.cityId,
          areaId: data.areaId,
          images: data.images || []
        };

        // Ensure images from backend are mapped to PascalCase if they come as camelCase
        this.model.images = this.model.images.map((img: any) => ({
          Id: img.id || img.Id,
          ImageUrl: img.imageUrl || img.ImageUrl,
          ThumbnailUrl: img.thumbnailUrl || img.ThumbnailUrl,
          IsPrimary: img.isPrimary || img.IsPrimary
        }));

        // Pre-load cascading dropdowns
        if (this.model.countryId) this.loadRegions(this.model.countryId);
        if (this.model.regionId) this.loadCities(this.model.regionId);
        if (this.model.cityId) this.loadAreas(this.model.cityId);
      },
      error: (err) => {
        console.error('Failed to load listing', err);
        alert('Failed to load listing details');
      }
    });
  }

  loadCategories() {
    this.api.get<any[]>('categories').subscribe(data => this.categories = data);
  }

  setMenuItems() {
    const baseRoute = this.userRole === 'Agent' ? '/agent' : '/seller';
    this.menuItems = [
      { icon: 'bi-speedometer2', label: 'Dashboard', route: `${baseRoute}/dashboard` },
      { icon: 'bi-house-door', label: 'My Listings', route: `${baseRoute}/listings` },
      { icon: 'bi-envelope', label: 'Inquiries', route: `${baseRoute}/inquiries` },
      { icon: 'bi-credit-card', label: 'Subscription', route: `${baseRoute}/subscription` },
      { icon: 'bi-search', label: 'Browse', route: '/' },
      { icon: 'bi-person', label: 'Profile', route: `${baseRoute}/profile` }
    ];
  }

  goBack() {
    const baseRoute = this.userRole === 'Agent' ? '/agent' : '/seller';
    this.router.navigate([`${baseRoute}/listings`]);
  }

  loadCountries() {
    this.listingService.getCountries().subscribe(data => this.countries = data);
  }

  loadRegions(countryId: number) {
    if (countryId) {
      this.listingService.getRegions(countryId).subscribe(data => this.regions = data);
    }
  }

  loadCities(regionId: number) {
    if (regionId) {
      this.listingService.getCities(regionId).subscribe(data => this.cities = data);
    }
  }

  loadAreas(cityId: number) {
    if (cityId) {
      this.listingService.getAreas(cityId).subscribe(data => this.areas = data);
    }
  }

  onCountryChange() {
    this.regions = []; this.cities = []; this.areas = [];
    this.model.regionId = null; this.model.cityId = null; this.model.areaId = null;
    this.loadRegions(this.model.countryId);
  }

  onRegionChange() {
    this.cities = []; this.areas = [];
    this.model.cityId = null; this.model.areaId = null;
    this.loadCities(this.model.regionId);
  }

  onCityChange() {
    this.areas = [];
    this.model.areaId = null;
    this.loadAreas(this.model.cityId);
  }

  onFilesSelected(event: any) {
    const files: FileList = event.target.files;
    if (files && files.length > 0) {
      this.uploadError = null;
      this.isUploading = true;

      const filesArray = Array.from(files);
      this.listingService.uploadImages(filesArray).subscribe({
        next: (results) => {
          results.forEach((res, index) => {
            const isFirst = this.model.images.length === 0 && index === 0;
            this.model.images.push({
              Id: 0,
              ImageUrl: res.url,
              ThumbnailUrl: res.thumbnailUrl,
              IsPrimary: isFirst
            });
          });
          this.isUploading = false;
          event.target.value = '';
        },
        error: (err) => {
          this.isUploading = false;
          event.target.value = '';

          if (err.status === 413) {
            this.uploadError = 'Images are too large. Please select smaller photos.';
          } else {
            this.uploadError = err.error?.message || 'Failed to upload images. Check file sizes.';
          }
          console.error('Upload Error', err);
        }
      });
    }
  }

  removeImage(index: number) {
    const wasPrimary = this.model.images[index].IsPrimary;
    this.model.images.splice(index, 1);
    if (wasPrimary && this.model.images.length > 0) {
      this.model.images[0].IsPrimary = true;
    }
  }

  setPrimary(index: number) {
    this.model.images.forEach((img: any, i: number) => {
      img.IsPrimary = i === index;
    });
  }



  onSubmit() {
    if (!this.model.categoryId || !this.model.countryId || !this.model.regionId || !this.model.cityId || !this.model.areaId) {
      Swal.fire('Incomplete Location', 'Please fill in complete details including Category and Location.', 'warning');
      return;
    }

    if (!this.model.price || this.model.price <= 0) {
      Swal.fire('Invalid Price', 'Please enter a valid price for the property.', 'warning');
      return;
    }

    this.isSubmitting = true;
    const operation = this.isEditMode
      ? this.listingService.updateListing(this.listingId!, this.model)
      : this.listingService.createListing(this.model);

    operation.subscribe({
      next: () => {
        this.isSubmitting = false;
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: this.isEditMode ? 'Listing updated successfully' : 'Listing posted successfully',
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          const baseRoute = this.userRole === 'Agent' ? '/agent' : '/seller';
          this.router.navigate([`${baseRoute}/listings`]);
        });
      },
      error: (err) => {
        console.error('Operation failed', err);
        this.isSubmitting = false;

        let errMsg = this.isEditMode ? 'Failed to update listing' : 'Failed to create listing';
        if (err.error?.errors) {
          const errors = err.error.errors;
          errMsg = Object.keys(errors).map(key => `${key}: ${errors[key].join(', ')}`).join('\n');
        } else if (err.error?.message) {
          errMsg = err.error.message;
        } else if (err.error?.title) {
          errMsg = err.error.title;
        }

        Swal.fire('Error', errMsg, 'error');
      }
    });
  }
}
