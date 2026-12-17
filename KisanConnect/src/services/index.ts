// Service layer barrel. Every module here currently uses the LocalStorage-backed store;
// each can be re-implemented with fetch() calls to a FastAPI backend without touching UI code.
export * from './authService';
export * from './userService';
export * from './productService';
export * from './chatService';
export * from './orderService';
export * from './reviewService';
export * from './requirementService';
export * from './notificationService';
export * from './adminService';
