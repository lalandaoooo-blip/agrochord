import { createAuthClient } from 'better-auth/react';
import { emailOTPClient } from 'better-auth/client/plugins';

const authBaseUrl =
  typeof window !== 'undefined'
    ? window.location.origin
    : 'http://localhost:3005';

export const adminAuthClient = createAuthClient({
  baseURL: authBaseUrl,
  basePath: '/api/auth',
  plugins: [emailOTPClient()],
  fetchOptions: {
    credentials: 'include',
  },
});
