import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import type { ValidatedEnv } from '../config/env.validation';

export type EmailOtpPurpose =
  | 'sign-in'
  | 'email-verification'
  | 'forget-password'
  | 'change-email';

interface SendOtpEmailInput {
  email: string;
  otp: string;
  type: EmailOtpPurpose;
}

export interface SendStaffInviteEmailInput {
  email: string;
  recipientName: string;
  inviterName: string;
  roleLabel: string;
  inviteUrl: string;
}

const OTP_EMAIL_COPY: Record<
  EmailOtpPurpose,
  { subject: string; heading: string; intro: string }
> = {
  'email-verification': {
    subject: 'Verify your Agrochord email',
    heading: 'Confirm your email address',
    intro:
      'Use the 6-digit verification code below to verify your Agrochord account. This code expires in 10 minutes.',
  },
  'forget-password': {
    subject: 'Reset your Agrochord password',
    heading: 'Reset your password',
    intro:
      'Use the 6-digit security code below to reset your Agrochord password. This code expires in 10 minutes.',
  },
  'sign-in': {
    subject: 'Your Agrochord sign-in code',
    heading: 'Sign in to Agrochord',
    intro:
      'Use the 6-digit code below to sign in to your Agrochord account. This code expires in 10 minutes.',
  },
  'change-email': {
    subject: 'Confirm your new Agrochord email',
    heading: 'Confirm your new email address',
    intro:
      'Use the 6-digit code below to confirm your email address update. This code expires in 10 minutes.',
  },
};

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resendClient: Resend | null;
  private readonly fromAddress: string;
  private readonly isProduction: boolean;
  private readonly allowConsoleOtp: boolean;

  public constructor(
    private readonly configService: ConfigService<ValidatedEnv, true>,
  ) {
    const apiKey = this.configService.get('RESEND_API_KEY', { infer: true });
    this.fromAddress = this.configService.get('EMAIL_FROM', { infer: true });
    this.isProduction =
      this.configService.get('NODE_ENV', { infer: true }) === 'production';
    this.allowConsoleOtp = this.configService.get('ALLOW_CONSOLE_OTP', {
      infer: true,
    });
    this.resendClient = apiKey.trim().length > 0 ? new Resend(apiKey) : null;
  }

  public async sendOtpEmail(input: SendOtpEmailInput): Promise<void> {
    const copy = OTP_EMAIL_COPY[input.type];

    if (!this.resendClient) {
      if (this.isProduction && !this.allowConsoleOtp) {
        this.logger.error(
          `RESEND_API_KEY is missing in production; unable to deliver ${input.type} OTP to ${input.email}`,
        );
        throw new Error('Email delivery service is not configured');
      }

      this.logger.log(
        `[EMAIL OTP] type=${input.type} recipient=${input.email} otp=${input.otp}`,
      );
      return;
    }

    const htmlBody = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background-color:#F1F5EC;padding:32px 16px;color:#10301F;">
        <div style="max-width:480px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E4EBDD;">
          <div style="background:#0F3B26;padding:24px 28px;">
            <span style="color:#F5B731;font-size:20px;font-weight:700;letter-spacing:-0.02em;">Agrochord</span>
          </div>
          <div style="padding:28px;">
            <h1 style="margin:0 0 12px;font-size:22px;color:#0F3B26;">${copy.heading}</h1>
            <p style="margin:0 0 24px;font-size:15px;line-height:1.55;color:#4A6354;">${copy.intro}</p>
            <div style="background:#F1F5EC;border:1px solid #DCE7D2;border-radius:12px;padding:18px;text-align:center;font-size:32px;font-weight:700;letter-spacing:8px;color:#0F3B26;">
              ${input.otp}
            </div>
            <p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#4A6354;">
              If you did not request this code, you can safely ignore this email.
            </p>
          </div>
        </div>
      </div>
    `.trim();

    const textBody = `${copy.heading}\n\n${copy.intro}\n\nVerification code: ${input.otp}\n\nIf you did not request this code, you can safely ignore this email.`;

    const { error } = await this.resendClient.emails.send({
      from: this.fromAddress,
      to: input.email,
      subject: copy.subject,
      html: htmlBody,
      text: textBody,
    });

    if (error) {
      this.logger.error(
        `Failed to send ${input.type} OTP email via Resend: ${error.message}`,
      );
      throw new Error(`Failed to send verification email: ${error.message}`);
    }
  }

  public async sendStaffInviteEmail(
    input: SendStaffInviteEmailInput,
  ): Promise<void> {
    if (!this.resendClient) {
      this.logger.log(
        `[STAFF INVITE] recipient=${input.email} role=${input.roleLabel} url=${input.inviteUrl}`,
      );
      return;
    }

    const htmlBody = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background-color:#F1F5EC;padding:32px 16px;color:#10301F;">
        <div style="max-width:500px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E4EBDD;">
          <div style="background:#0F3B26;padding:24px 28px;">
            <span style="color:#F5B731;font-size:20px;font-weight:700;letter-spacing:-0.02em;">Agrochord</span>
          </div>
          <div style="padding:28px;">
            <h1 style="margin:0 0 12px;font-size:22px;color:#0F3B26;">You are invited to Agrochord</h1>
            <p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#4A6354;">
              Hi ${input.recipientName}, ${input.inviterName} invited you to join the <strong>Agrochord Admin and Ops Dashboard</strong> as <strong>${input.roleLabel}</strong>.
            </p>
            <p style="margin:0 0 24px;font-size:14px;line-height:1.55;color:#4A6354;">
              Click the button below to accept your invitation and create your login password. This link expires in 48 hours.
            </p>
            <div style="text-align:center;margin:0 0 24px;">
              <a href="${input.inviteUrl}" style="display:inline-block;background:#F5B731;color:#092F20;font-weight:700;font-size:14px;text-decoration:none;padding:12px 28px;border-radius:9999px;">
                Accept Invite &amp; Set Password
              </a>
            </div>
            <p style="margin:0;font-size:12px;line-height:1.5;color:#6E8075;word-break:break-all;">
              Or copy this link into your browser: ${input.inviteUrl}
            </p>
          </div>
        </div>
      </div>
    `.trim();

    const textBody = `Hi ${input.recipientName},\n\n${input.inviterName} invited you to join the Agrochord Admin and Ops Dashboard as ${input.roleLabel}.\n\nAccept your invite and create your password here (expires in 48 hours):\n${input.inviteUrl}`;

    const { error } = await this.resendClient.emails.send({
      from: this.fromAddress,
      to: input.email,
      subject: `You are invited to Agrochord as ${input.roleLabel}`,
      html: htmlBody,
      text: textBody,
    });

    if (error) {
      this.logger.error(
        `Failed to send staff invite email via Resend: ${error.message}`,
      );
      throw new Error(`Failed to send invite email: ${error.message}`);
    }
  }
}
