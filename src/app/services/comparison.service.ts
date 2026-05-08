import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

const STORAGE_KEY = 'rp_compare_list';
const MAX_COMPARE = 3;

@Injectable({
    providedIn: 'root'
})
export class ComparisonService {
    private listSubject = new BehaviorSubject<any[]>(this.loadFromStorage());
    list$ = this.listSubject.asObservable();

    private loadFromStorage(): any[] {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch {
            return [];
        }
    }

    private save(list: any[]) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        this.listSubject.next(list);
    }

    getList(): any[] {
        return this.listSubject.getValue();
    }

    isInList(id: number): boolean {
        return this.getList().some(p => p.id === id);
    }

    add(listing: any): boolean {
        const current = this.getList();
        if (current.length >= MAX_COMPARE) {
            return false; // Max reached
        }
        if (this.isInList(listing.id)) {
            return true; // Already in list
        }
        this.save([...current, listing]);
        return true;
    }

    remove(id: number) {
        const updated = this.getList().filter(p => p.id !== id);
        this.save(updated);
    }

    toggle(listing: any): boolean {
        if (this.isInList(listing.id)) {
            this.remove(listing.id);
            return false; // removed
        } else {
            return this.add(listing); // true = added, false = max reached
        }
    }

    clear() {
        this.save([]);
    }

    get count(): number {
        return this.getList().length;
    }
}
