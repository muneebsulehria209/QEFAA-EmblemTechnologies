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
    if (this.role === 'student') {
      this.sideMenu = [
        { routerLink: '/student-portal/dashboard', img: 'assets/images/sidebar/dashboard.svg', text: 'Dashboard' },
        { routerLink: '/student-portal/resource', img: 'assets/images/sidebar/resources-student.svg', text: 'Resources' },
        { routerLink: '/student-portal/ai-practice', img: 'assets/images/sidebar/ai-student.svg', text: 'AI Practive' },
        { routerLink: '/student-portal/mock-exam', img: 'assets/images/sidebar/mock-exam.svg', text: 'Mock Exam' },
        { routerLink: '/student-portal/activity', img: 'assets/images/sidebar/my-activity.svg', text: 'My Activity' },
        { routerLink: '/student-portal/progress', img: 'assets/images/sidebar/progress.svg', text: 'Progress' },
        { routerLink: '/student-portal/profile', img: 'assets/images/sidebar/profile.svg', text: 'Profile' },
      ];
    } else if (this.role === 'superadmin') {
      this.sideMenu = [
        { routerLink: '/admin-portal/dashboard', img: 'assets/images/sidebar/dashboard.svg', text: 'Dashboard' },
        { routerLink: '/admin-portal/academic-structure', img: 'assets/images/sidebar/academic.svg', text: 'Academic Structure' },
        { routerLink: '/admin-portal/resource', img: 'assets/images/sidebar/resources.svg', text: 'Resources' },
        { routerLink: '/admin-portal/student', img: 'assets/images/sidebar/students.svg', text: 'Students' },
        { routerLink: '/admin-portal/teacher', img: 'assets/images/sidebar/teachers.svg', text: 'Teachers' },
        { routerLink: '/admin-portal/ai-processing', img: 'assets/images/sidebar/ai.svg', text: 'AI Processing' },
        { routerLink: '/admin-portal/analytics', img: 'assets/images/sidebar/analytics.svg', text: 'Analytics' },
        { routerLink: '/admin-portal/subscriptions', img: 'assets/images/sidebar/subscriptions.svg', text: 'Subscriptions' },
        { routerLink: '/admin-portal/user-management', img: 'assets/images/sidebar/user-management.svg', text: 'User Management' },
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