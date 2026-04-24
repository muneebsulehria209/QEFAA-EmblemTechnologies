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
    studentResources: '/student/resources',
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


  mockExams: {
    getAll: '/student/mock-exams',
    add: '/student/mock-exams',
    update: '/student/mock-exams',
    delete: '/student/mock-exams',
    stats: '/student/mock-exams/stats',
  },

};