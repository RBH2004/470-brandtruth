import type { UserRole } from '../entities/user.entity.js';

/** The small, safe subset of a User that is kept in the session cookie's server-side store. */
export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

// Tell TypeScript that req.session can hold a `user`.
declare module 'express-session' {
  interface SessionData {
    user?: SessionUser;
    flash?: { type: string; message: string };
  }
}
