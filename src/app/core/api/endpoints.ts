export const API_ENDPOINTS = {
  public: {
    getBoards: '/academic/public/boards',
    getLevels: '/academic/public/levels',
    getSubjects: '/academic/public/subjects',
  },

  auth: {
    login: '/auth/login',
    profileInfo: '/auth/me',
    updateProfile: '/auth/update-profile',
    signup: '/auth/signup',
    verifyEmail: '/auth/verify-email',
    resendEmail: '/auth/verify-email/resend',
    forgotPassword: '/auth/forgot-password',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    acceptInvite: '/invitation/accept-invite',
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
    getSubjectCategories: '/academic/subject-categories',
    getSubjectCodes: '/subject-code-mappings',
  },

  topics: {
    getAll: '/mock-exams/topics',
    addTopicWiseExam: '/mock-exams/topic-wise',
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
    studentInfo: '/admin/students',
  },


  mockExams: {
    getAll: '/mock-exams',
    add: '/mock-exams',
    update: '/mock-exams',
    delete: '/mock-exams',
    stats: '/mock-exams/stats',
  },

};