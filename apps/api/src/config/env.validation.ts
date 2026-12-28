import { z } from 'zod';

function isValidPostgresUrl(connectionUrl: string): boolean {
  return (
    connectionUrl.startsWith('postgresql://') ||
    connectionUrl.startsWith('postgres://') ||
    connectionUrl.startsWith('prisma+postgres://')
  );
}

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .refine(
      isValidPostgresUrl,
      'DATABASE_URL must start with postgresql://, postgres://, or prisma+postgres://',
    ),
  DIRECT_URL: z
    .string()
    .optional()
    .refine(
      (value) => !value || isValidPostgresUrl(value),
      'DIRECT_URL must start with postgresql://, postgres://, or prisma+postgres://',
    ),
  BETTER_AUTH_SECRET: z
    .string()
    .min(32, 'BETTER_AUTH_SECRET must be at least 32 characters'),
  BETTER_AUTH_URL: z
    .string()
    .url('BETTER_AUTH_URL must be a valid URL')
    .default('http://localhost:4000'),
  ADMIN_APP_URL: z
    .string()
    .url('ADMIN_APP_URL must be a valid URL')
    .default('http://localhost:3005'),
  RESEND_API_KEY: z.string().optional().default(''),
  ALLOW_CONSOLE_OTP: z
    .enum(['true', 'false'])
    .optional()
    .default('false')
    .transform((value) => value === 'true'),
  ENABLE_TEST_STARTER_BALANCE: z
    .enum(['true', 'false'])
    .optional()
    .default('false')
    .transform((value) => value === 'true'),
  EMAIL_FROM: z
    .string()
    .min(1)
    .default('Agrochord <no-reply@agrochord.com>'),
  CORS_ORIGINS: z
    .string()
    .default(
      'http://localhost:8081,http://localhost:3000,http://localhost:3005,http://localhost:5173',
    ),
  TRUSTED_ORIGINS: z
    .string()
    .default(
      'agrochord://,exp://,http://localhost:8081,http://localhost:3000,http://localhost:3005,http://localhost:5173',
    ),
  THROTTLE_TTL_MS: z.coerce.number().int().positive().default(60000),
  THROTTLE_LIMIT: z.coerce.number().int().positive().default(100),
});

export type ValidatedEnv = z.infer<typeof envSchema>;

export function validateEnv(rawConfig: Record<string, unknown>): ValidatedEnv {
  const result = envSchema.safeParse(rawConfig);

  if (!result.success) {
    const formattedIssues = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formattedIssues}`);
  }

  return result.data;
}
