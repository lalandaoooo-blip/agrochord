import { z } from 'zod';
import { nigerianPhoneSchema } from './common';

const otpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Verification code must be a 6-digit number');

export const strongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password cannot exceed 128 characters')
  .regex(/[A-Za-z]/, 'Password must include at least one letter')
  .regex(/\d/, 'Password must include at least one number');

export const registerInputSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  phoneNumber: nigerianPhoneSchema.optional(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password cannot exceed 128 characters'),
  firstName: z.string().trim().min(2, 'First name is required').max(60),
  lastName: z.string().trim().min(2, 'Last name is required').max(60),
});

export const signUpInputSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter your full name')
    .max(120, 'Full name is too long'),
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: strongPasswordSchema,
});

export const loginInputSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const sendEmailOtpInputSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  type: z.enum(['email-verification', 'sign-in', 'forget-password']),
});

export const verifyEmailOtpInputSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  otp: otpCodeSchema,
});

export const resetPasswordWithOtpInputSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  otp: otpCodeSchema,
  password: strongPasswordSchema,
});

const optionalNormalizedPhoneSchema = z
  .preprocess(
    (rawValue) =>
      typeof rawValue === 'string' ? rawValue.replace(/\s+/g, '') : rawValue,
    z.union([nigerianPhoneSchema, z.literal(''), z.null()]).optional(),
  )
  .transform((phoneValue) => {
    if (phoneValue === undefined) {
      return undefined;
    }
    return phoneValue === null || phoneValue.length === 0 ? null : phoneValue;
  });

export const updateProfileInputSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter your full name')
    .max(120, 'Full name is too long'),
  phoneNumber: optionalNormalizedPhoneSchema,
});

export const changePasswordInputSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: strongPasswordSchema,
  revokeOtherSessions: z.boolean().optional().default(true),
});

export const deleteAccountInputSchema = z.object({
  password: z.string().min(1, 'Enter your current password to confirm'),
});

export type RegisterInput = z.infer<typeof registerInputSchema>;
export type SignUpInput = z.infer<typeof signUpInputSchema>;
export type LoginInput = z.infer<typeof loginInputSchema>;
export type SendEmailOtpInput = z.infer<typeof sendEmailOtpInputSchema>;
export type VerifyEmailOtpInput = z.infer<typeof verifyEmailOtpInputSchema>;
export type ResetPasswordWithOtpInput = z.infer<
  typeof resetPasswordWithOtpInputSchema
>;
export type UpdateProfileInput = z.infer<typeof updateProfileInputSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordInputSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountInputSchema>;
