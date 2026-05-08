import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ReviewService {
    constructor(private api: ApiService) { }

    getReviewsForListing(listingId: number): Observable<any[]> {
        return this.api.get<any[]>(`reviews/listing/${listingId}`);
    }

    submitReview(data: { listingId: number; rating: number; comment: string }): Observable<any> {
        return this.api.post<any>('reviews', data);
    }

    deleteReview(id: number): Observable<any> {
        return this.api.delete(`reviews/${id}`);
    }
}
