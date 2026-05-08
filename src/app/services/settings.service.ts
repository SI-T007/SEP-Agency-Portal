import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface SystemSettings {
    currencySymbol: string;
    adsPerPage: number;
    imagesPerAd: number;
    featuredAdsEnabled: boolean;
    extendedAdsEnabled: boolean;
    adExpirationDays: number;
    paypalClientId?: string;
    paypalSecret?: string;
}

@Injectable({
    providedIn: 'root'
})
export class SettingsService {
    private settingsSubject = new BehaviorSubject<SystemSettings>({
        currencySymbol: '$',
        adsPerPage: 10,
        imagesPerAd: 5,
        featuredAdsEnabled: true,
        extendedAdsEnabled: true,
        adExpirationDays: 30
    });

    settings$ = this.settingsSubject.asObservable();

    constructor(private api: ApiService) {
        this.loadSettings();
    }

    loadSettings(): void {
        this.api.get<SystemSettings>('settings').subscribe({
            next: (settings) => {
                if (settings) {
                    this.settingsSubject.next(settings);
                }
            },
            error: (err) => console.error('Failed to load system settings', err)
        });
    }

    get currentSettings(): SystemSettings {
        return this.settingsSubject.value;
    }

    updateSettings(settings: SystemSettings): Observable<void> {
        return this.api.put<void>('settings', settings).pipe(
            tap(() => {
                this.settingsSubject.next(settings);
            })
        );
    }
}
