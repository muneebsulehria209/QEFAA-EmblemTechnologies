import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layouts/main-layout/main-layout';

import { Login } from './features/auth/login/login';
import { Role } from './features/auth/role/role';
import { StudentRegisteration } from './features/auth/student-registeration/student-registeration';
import { TeacherRegisteration } from './features/auth/teacher-registeration/teacher-registeration';
import { Verification } from './features/auth/verification/verification';
import { Verified } from './features/auth/verified/verified';


import { Dashboard } from './features/student-portal/dashboard/dashboard';
import { Slaughterer } from './features/student-portal/slaughterer/slaughterer';
import { Animals } from './features/student-portal/animals/animals';
import { LiveFeed } from './features/student-portal/live-feed/live-feed';
import { CameraView } from './features/student-portal/live-feed/cameraView/cameraView';
import { Devices } from './features/student-portal/devices/devices';
import { Zones } from './features/student-portal/zones/zones';
import { Shift } from './features/student-portal/shift/shift';
import { Alerts } from './features/student-portal/alerts/alerts';

// QEFAA Admin Signup Follow
// import { Register } from './features/auth/qefaa-admin-signup/register/register';
// import { VerifyEmail } from './features/auth/qefaa-admin-signup/verify-email/verify-email';

import { Activation } from './features/auth/activation/activation';
import { authGuard } from './core/guards/auth.guard';
import { ForgetPassword } from './features/auth/forget-password/forget-password';
import { FollowEmail } from './features/auth/follow-email/follow-email';
import { ResetPassword } from './features/auth/reset-password/reset-password';
import { ResetPasswordSuccessful } from './features/auth/reset-password-successful/reset-password-successful';
import { Error } from './features/auth/error/error';

import { VideoPlayer } from './shared/components/video-player/video-player';
import { Download } from './features/auth/download/download';
import { Profile } from './features/auth/profile/profile';

import { AdminDashboard } from './features/admin-portal/dashboard/dashboard';
import { AcademicStructure } from './features/admin-portal/academic-structure/academic-structure';
import { Resource } from './features/admin-portal/resource/resource';
import { Student } from './features/admin-portal/student/student';


export const routes: Routes = [
  { path: 'login', component: Login },
  { path: '', component: Login },
  { path: 'role', component: Role },
  { path: 'student-registeration', component: StudentRegisteration },
  { path: 'teacher-registeration', component: TeacherRegisteration },
  { path: 'verification', component: Verification }, // SlaughterHouse & govt admins
  { path: 'verified', component: Verified }, // SlaughterHouse & govt admins


  // { path: 'signup', component: Register },  // QEFAA Admin
  // { path: 'verify-email', component: VerifyEmail },  // QEFAA Admin

  { path: 'activation', component: Activation }, // SlaughterHouse & govt admins

  { path: 'forgot-password', component: ForgetPassword },
  { path: 'follow-email', component: FollowEmail },
  { path: 'reset-password', component: ResetPassword },
  { path: 'reset-password-successful', component: ResetPasswordSuccessful },

  { path: 'download', component: Download },
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: 'profile', component: Profile },
    ]
  },
  {
    path: 'slaughterhouse-admin',
    component: MainLayoutComponent,
    children: [
      { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
      { path: 'slaughterer', component: Slaughterer, canActivate: [authGuard] },
      { path: 'animals', component: Animals, canActivate: [authGuard] },
      { path: 'live-feed', component: LiveFeed, canActivate: [authGuard] },
      { path: 'live-feed/cameraView/:id', component: CameraView, canActivate: [authGuard] },
      { path: 'video-player/:videoUrl', component: VideoPlayer, canActivate: [authGuard] },
      { path: 'devices', component: Devices, canActivate: [authGuard] },
      { path: 'zones', component: Zones, canActivate: [authGuard] },
      { path: 'shift', component: Shift, canActivate: [authGuard] },
      { path: 'alerts', component: Alerts, canActivate: [authGuard] },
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

      { path: 'live-feed/cameraView/:id', component: CameraView, canActivate: [authGuard] },
      { path: 'video-player/:videoUrl', component: VideoPlayer, canActivate: [authGuard] },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: 'error', component: Error },
  { path: '**', redirectTo: 'error' },
];