import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ListingService {
    constructor(private api: ApiService) { }

    getListings(filters?: any): Observable<any[]> {
        return this.api.get<any[]>('listings', filters);
    }

    getFeaturedListings(): Observable<any[]> {
        return this.api.get<any[]>('listings/featured');
    }

    getListing(id: number): Observable<any> {
        return this.api.get<any>(`listings/${id}`);
    }

    getSimilarListings(id: number): Observable<any[]> {
        return this.api.get<any[]>(`listings/similar/${id}`);
    }

    createListing(data: any): Observable<any> {
        return this.api.post('listings', data);
    }

    updateListing(id: number, data: any): Observable<any> {
        return this.api.put(`listings/${id}`, data);
    }

    deleteListing(id: number): Observable<any> {
        return this.api.delete(`listings/${id}`);
    }

    getMyListings(): Observable<any[]> {
        return this.api.get<any[]>('listings/my');
    }

    getAdminListings(): Observable<any[]> {
        return this.api.get<any[]>('listings/admin');
    }

    updateListingStatus(id: number, status: number): Observable<any> {
        return this.api.put(`listings/${id}/status`, status);
    }


    // Locations
    getCountries(): Observable<any[]> {
        return this.api.get<any[]>('locations/countries');
    }
    getRegions(countryId: number): Observable<any[]> {
        return this.api.get<any[]>(`locations/regions/${countryId}`);
    }
    getCities(regionId: number): Observable<any[]> {
        return this.api.get<any[]>(`locations/cities/${regionId}`);
    }
    getAreas(cityId: number): Observable<any[]> {
        return this.api.get<any[]>(`locations/areas/${cityId}`);
    }
    // Images
    uploadImages(files: File[]): Observable<any[]> {
        const formData = new FormData();
        files.forEach(file => {
            formData.append('files', file);
        });
        return this.api.post<any[]>('images/upload', formData);
    }

    // Inquiries
    createInquiry(data: any): Observable<any> {
        return this.api.post('inquiries', data);
    }

    getMyInquiries(): Observable<any[]> {
        return this.api.get<any[]>('inquiries/my');
    }
}
