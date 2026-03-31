import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SidebarService } from '../../../core/auth/sidebar.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss']
})
export class Sidebar {
  isOpen = false;
  collapsed = false;
  role: string | null = null;
  sideMenu: any = [];

  constructor(
    private _router: Router,
    public sidebarService: SidebarService
  ) {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      this.role = user?.role ?? null;
    }
  }

  ngOnInit() {
    if (this.role === 'slaughter_admin') {
      this.sideMenu = [
        { routerLink: '/student-portal/dashboard', img: 'assets/images/sidebar/dashboard.svg', text: 'Dashboard' },
        { routerLink: '/student-portal/slaughter-house', img: 'assets/images/sidebar/resources.svg', text: 'Resources' },
        { routerLink: '/student-portal/slaughterer', img: 'assets/images/sidebar/ai.svg', text: 'AI Practice' },
        { routerLink: '/student-portal/animals', img: 'assets/images/sidebar/mock-exam.svg', text: 'Mock Exams' },
        { routerLink: '/student-portal/live-feed', img: 'assets/images/sidebar/my-activity.svg', text: 'My Activity' },
        { routerLink: '/student-portal/devices', img: 'assets/images/sidebar/progress.svg', text: 'Progress' },
        { routerLink: '/student-portal/regulatory', img: 'assets/images/sidebar/profile.svg', text: 'Profile' },        
      ];
    } else if (this.role === 'superadmin') {
      this.sideMenu = [
        { routerLink: '/admin-portal/dashboard', img: 'assets/images/sidebar/dashboard.svg', text: 'Dashboard' },
        { routerLink: '/admin-portal/academic-structure', img: 'assets/images/sidebar/academic.svg', text: 'Academic Structure' },
        { routerLink: '/admin-portal/resource', img: 'assets/images/sidebar/resources.svg', text: 'Resources' },
        { routerLink: '/admin-portal/live-feed', img: 'assets/images/sidebar/students.svg', text: 'Students' },
        { routerLink: '/admin-portal/devices', img: 'assets/images/sidebar/teachers.svg', text: 'Teachers' },
        { routerLink: '/admin-portal/zones', img: 'assets/images/sidebar/ai.svg', text: 'AI Processing' },
        { routerLink: '/admin-portal/shift', img: 'assets/images/sidebar/analytics.svg', text: 'Analytics' },
        { routerLink: '/admin-portal/alerts', img: 'assets/images/sidebar/subscriptions.svg', text: 'Subscriptions' },
        { routerLink: '/admin-portal/alerts', img: 'assets/images/sidebar/user-management.svg', text: 'User Management' },
      ];
    }
  }

  toggleSidebar() {
    this.isOpen = !this.isOpen;
  }

  toggleCollapse() {
    this.collapsed = !this.collapsed;
  }

  logout() {
    localStorage.clear();
    this._router.navigate(['/login']);
  }
}