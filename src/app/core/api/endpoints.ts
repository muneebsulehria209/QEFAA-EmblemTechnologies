import { resource } from "@angular/core";

export const API_ENDPOINTS = {
  public: {
    getBoards: '/academic/public/boards',
    getGrades: '/academic/public/levels',
    getSubjects: '/academic/public/subjects',
  },

  auth: {
    login: '/auth/login',
    profileInfo: '/auth/me',
    updateProfile: '/auth/update-profile',
    signup: '/auth/signup',
    verifyEmail: '/auth/verify-email',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    acceptInvite: '/invitation/accept-invite',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password'
  },

  dashboard: {
    stats: '/admin/dashboard/stats',
  },

  boards: {
    getAll: '/academic/boards',
    addBoard: '/academic/boards',
    updateBoard: '/academic/boards',
    deleteBoard: '/academic/boards',
  },

  levels: {
    getAll: '/academic/levels',
    addLevel: '/academic/levels',
    updateLevel: '/academic/levels',
    deleteLevel: '/academic/levels',
  },
  
  subjects: {
    getAll: '/academic/subjects',
    addSubject: '/academic/subjects',
    updateSubject: '/academic/subjects',
    deleteSubject: '/academic/subjects',
  },

  types: {
    getAll: '/academic/types',
    addType: '/academic/types',
    updateType: '/academic/types',
    deleteType: '/academic/types',
  },

  resource: {
    getAll: '/resources',
    addResource: '/resources',
    updateResource: '/resources',
    deleteResource: '/resources',
    stats: '/resources/stats',
  },

  subscriptions: {
    getAll: '/resources',
    addResource: '/resources',
    updateResource: '/resources',
    deleteResource: '/resources',
    stats: '/resources/stats',
  },

  students: {
    getAll: '/admin/students',
    addStudent: '/admin/students',
    updateStudent: '/admin/students',
    deleteStudent: '/admin/students',
  },


  amanahAdmin: {
    recentActivities: '/dashboard/admin/recent-events'
  },

  slaughterer: {
    getAll: '/slaughterhouse/slaughtermen',
    addslaughterman: '/slaughterhouse/add-slaughterman',
    updateslaughterman: '/slaughterhouse/slaughtermen',
    deleteslaughterman: '/slaughterhouse/slaughtermen',
  },

  slaughterhouse: {
    getAll: '/slaughterhouse/slaughterhouses',
    addSlaughterHouse: '/invitation/invite',
    getAllRegional: '/slaughterhouse/region-slaughterhouses',
  },
  
  animals: {
    recent: '/animal/recent',
  },
  
  devices: {
    getAll: '/devices/all',
    addDevice: '/devices',
    updateDevice: '/devices/components',
    deleteDevice: '/devices',
  },

  regulatory: {
    addRegulatory: '/invitation/invite-govt-admin',
    getAll: '/invitation/govt-admins'
  },

  certificates: {
    getAll: '/certificate/',
    addCertificates: '/certificate/',
    updateCertificates: '/certificate',
    deleteCertificates: '/certificate',
  },

  zones: {
    getAll: '/slaughterhouse/zones',
    addZone: '/slaughterhouse/zones',
    updateZone: '/slaughterhouse/zones',
    deleteZone: '/slaughterhouse/zones',
  },

  shift: {
    getAll: '/slaughterhouse/shifts',
    addShift: '/slaughterhouse/shifts',
    updateShift: '/slaughterhouse/shifts',
    deleteShift: '/slaughterhouse/shifts',
  },

  alters: {
    getAll: '/notification/alerts?limit=100',
    gettop3: '/notification/alerts?limit=2'
  }
};