export const ROUTES = {
  // Auth Stack
  AUTH_STACK: 'AuthStack',
  LOGIN: 'Login',

  // Main Stack
  MAIN_STACK: 'MainStack',
  HOME: 'Home',
  NOTIFICATIONS: 'Notifications',
  
  // Users Stack
  USERS_STACK: 'UsersStack',
  USERS_LIST: 'UsersList',
  USER_DETAIL: 'UserDetail',
  ADD_USER: 'AddUser',
  EDIT_USER: 'EditUser',
  
  // Plans Stack
  PLANS_STACK: 'PlansStack',
  PLANS_LIST: 'PlansList',
  PLAN_DETAIL: 'PlanDetail',
  ADD_PLAN: 'AddPlan',
  EDIT_PLAN: 'EditPlan',
  
  // Payments Stack
  PAYMENTS_STACK: 'PaymentsStack',
  PAYMENTS_LIST: 'PaymentsList',
  PAYMENT_DETAIL: 'PaymentDetail',
  CREATE_PAYMENT: 'CreatePayment',
  
  // Invoices Stack
  INVOICES_STACK: 'InvoicesStack',
  INVOICES_LIST: 'InvoicesList',
  INVOICE_DETAIL: 'InvoiceDetail',
  CREATE_INVOICE: 'CreateInvoice',
  
  // Profile
  PROFILE_STACK: 'ProfileStack',
  PROFILE: 'Profile',
  EDIT_PROFILE: 'EditProfile',
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: '@auth_token',
  USER_DATA: '@user_data',
  API_HOST_OVERRIDE: '@api_host_override',
};

export const API_ENDPOINTS = {
  // Auth
  REGISTER: '/admin/register',
  LOGIN: '/admin/login',
  PROFILE: '/admin/profile',
  
  // Users
  USERS: '/users',
  USERS_CREATE: '/users/create',
  USERS_SEARCH: '/users/search',
  USER_BY_ID: (id: string) => `/users/${id}`,
  
  // Plans
  PLANS: '/plans',
  PLANS_CREATE: '/plans/create',
  PLAN_BY_ID: (id: string) => `/plans/${id}`,
  
  // Payments
  PAYMENTS: '/payments',
  PAYMENTS_CREATE: '/payments/create',
  PAYMENT_BY_ID: (id: string) => `/payments/${id}`,
  PAYMENTS_BY_USER: (userId: string) => `/payments/user/${userId}`,
  
  // Invoices
  INVOICES: '/invoices',
  INVOICES_CREATE: '/invoices/create',
  INVOICE_BY_ID: (id: string) => `/invoices/${id}`,
  INVOICES_BY_USER: (userId: string) => `/invoices/user/${userId}`,
};

export const PAYMENT_METHODS = ['CASH', 'UPI', 'CARD'] as const;
export const PLAN_TYPES = ['REGULAR', 'PREMIUM', 'SILENT'] as const;
