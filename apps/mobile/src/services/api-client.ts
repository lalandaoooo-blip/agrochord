import { createAgrochordApiClient } from '@agrochord/api-client';

const DEFAULT_API_BASE_URL = 'http://localhost:4000';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.trim() || DEFAULT_API_BASE_URL;

export const agrochordApiClient = createAgrochordApiClient({
  baseUrl: API_BASE_URL,
});

