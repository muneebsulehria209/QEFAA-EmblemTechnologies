import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layouts/main-layout/main-layout';

import { Login } from './features/auth/login/login';
import { Role } from './features/auth/role/role';
import { StudentRegisteration } from './features/auth/student-registeration/student-registeration';
import { TeacherRegisteration } from './features/auth/teacher-registeration/teacher-registeration';
import { Verification } from './features/auth/verification/verification';
import { Verified } from './features/auth/verified/verified';
import { ForgetPassword } from './features/auth/forget-password/forget-password';
import { CheckEmail } from './features/auth/check-email/check-email';
import { ResetPassword } from './features/auth/reset-password/reset-password';
import { ResetPasswordSuccessful } from './features/auth/reset-password-successful/reset-password-successful';

import { Activation } from './features/auth/activation/activation';
import { authGuard } from './core/guards/auth.guard';
import { Error } from './features/auth/error/error';

import { Download } from './features/auth/download/download';
import { Profile } from './features/auth/profile/profile';

//adminPortal
import { AdminDashboard } from './features/admin-portal/dashboard/dashboard';
import { AcademicStructure } from './features/admin-portal/academic-structure/academic-structure';
import { Resource } from './features/admin-portal/resource/resource';
import { Student } from './features/admin-portal/student/student';
import { AIprocessing } from './features/admin-portal/ai-processing/ai-processing';

//studentPortal
import { MockExam } from './features/student-portal/mock-exam/mock-exam';
import { StudentResources } from './features/student-portal/resources/resources';
import { StudentDetail } from './shared/components/student-detail/student-detail';
import { AIPractice } from './features/student-portal/ai-practice/ai-practice';


export const routes: Routes = [
  { path: 'login', component: Login },
  { path: '', component: Login },
  { path: 'role', component: Role },
  { path: 'student-registeration', component: StudentRegisteration },
  { path: 'teacher-registeration', component: TeacherRegisteration },
  { path: 'verification', component: Verification },
  { path: 'verified', component: Verified },
  { path: 'forgot-password', component: ForgetPassword },
  { path: 'check-email', component: CheckEmail },
  { path: 'reset-password', component: ResetPassword },
  { path: 'reset-password-successful', component: ResetPasswordSuccessful },

  // { path: 'signup', component: Register },  // QEFAA Admin
  // { path: 'verify-email', component: VerifyEmail },  // QEFAA Admin

  { path: 'activation', component: Activation },
  { path: 'download', component: Download },
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: 'profile', component: Profile },
    ]
  },
  {
    path: 'student-portal',
    component: MainLayoutComponent,
    children: [
      // { path: 'dashboard', component: AdminDashboard, canActivate: [authGuard] },
      { path: 'ai-practice', component: AIPractice, canActivate: [authGuard] },
      { path: 'mock-exam', component: MockExam, canActivate: [authGuard] },
      { path: 'resource', component: StudentResources, canActivate: [authGuard] },

      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  {
    path: 'admin-portal',
    component: MainLayoutComponent,
    children: [
      { path: 'dashboard', component: AdminDashboard, canActivate: [authGuard] },
      { path: 'academic-structure', component: AcademicStructure, canActivate: [authGuard] },
      { path: 'resource', component: Resource, canActivate: [authGuard] },
      { path: 'student', component: Student, canActivate: [authGuard] },
      { path: 'student/student-detail/:id', component: StudentDetail, canActivate: [authGuard] },
      { path: 'ai-processing', component: AIprocessing, canActivate: [authGuard] },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  // { path: 'error', component: Error },
  // { path: '**', redirectTo: 'error' },
];