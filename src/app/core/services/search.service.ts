import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  // Use BehaviorSubject so new subscribers get the last search term immediately
  private searchSource = new BehaviorSubject<string>('');
  currentSearch$ = this.searchSource.asObservable();

  updateSearch(term: string) {
    this.searchSource.next(term);
  }
}