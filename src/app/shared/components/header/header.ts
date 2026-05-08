import { Component } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterModule } from '@angular/router';
import { InitialsPipe } from '../../../../../src/app/core/pipes/initials.pipe';
import { SidebarService } from '../../../core/auth/sidebar.service';
import { FormsModule } from '@angular/forms';
import { SearchService } from '../../../core/services/search.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
    InitialsPipe,
    RouterModule,
    FormsModule,
    CommonModule
],
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class Header {
  user: any = {};
  roleText: Record<string, string> = {
    'superadmin': 'Super Admin',
    'student': 'Student',
    'teacher': 'Teacher',
  };
  search: string = '';
  constructor(
    private _router: Router,
    public sidebarService: SidebarService,
    private searchService: SearchService
  ) {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      this.user = JSON.parse(userStr);
    }
  }

  logout() {
    localStorage.clear();
    this._router.navigate(['/login']);
  }

  onSearchChange() {
    this.searchService.updateSearch(this.search);
  }
}