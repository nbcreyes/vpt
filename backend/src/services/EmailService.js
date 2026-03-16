import * as Brevo from "@getbrevo/brevo";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

function getClient() {
  const client = new Brevo.TransactionalEmailsApi();
  client.setApiKey(
    Brevo.TransactionalEmailsApiApiKeys.apiKey,
    env.BREVO_API_KEY
  );
  return client;
}

function sender() {
  return {
    name: env.EMAIL_FROM_NAME,
    email: env.EMAIL_FROM_ADDRESS,
  };
}

/**
 * Dev fallback — logs the email payload to the console when
 * BREVO_API_KEY is not configured (e.g. first run before setup).
 */
function devLog(to, subject, html) {
  logger.info({
    msg: "── DEV EMAIL (not sent — set BREVO_API_KEY to enable) ──",
    to,
    subject,
    html,
  });
}

export class EmailService {
  static async sendInvite({ to, inviteToken, tenantName, invitedByName }) {
    const inviteUrl = `${env.FRONTEND_URL}/accept-invite?token=${inviteToken}`;
    const subject = `You have been invited to join ${tenantName} on VPT`;
    const html = `
      <!DOCTYPE html>
      <html>
        <body style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px;color:#111">
          <h2 style="margin-bottom:8px">You have been invited</h2>
          <p style="color:#444;line-height:1.6">
            <strong>${invitedByName}</strong> has invited you to join
            <strong>${tenantName}</strong> on the Vendor &amp; Procurement Tracker.
          </p>
          <p style="color:#444;line-height:1.6">
            This invite link expires in <strong>48 hours</strong>.
          </p>
          <a href="${inviteUrl}"
             style="display:inline-block;margin-top:16px;padding:12px 28px;
                    background:#2563eb;color:#fff;border-radius:6px;
                    text-decoration:none;font-weight:600;font-size:15px">
            Accept Invite
          </a>
          <p style="margin-top:24px;font-size:13px;color:#888">
            Or paste this link into your browser:<br/>
            <a href="${inviteUrl}" style="color:#2563eb">${inviteUrl}</a>
          </p>
          <hr style="margin-top:32px;border:none;border-top:1px solid #eee"/>
          <p style="font-size:12px;color:#aaa">
            If you did not expect this invite, you can safely ignore this email.
          </p>
        </body>
      </html>
    `;

    if (!env.BREVO_API_KEY) {
      devLog(to, subject, html);
      return;
    }

    try {
      const client = getClient();
      const email = new Brevo.SendSmtpEmail();
      email.sender = sender();
      email.to = [{ email: to }];
      email.subject = subject;
      email.htmlContent = html;

      const result = await client.sendTransacEmail(email);
      logger.info({ msg: "Invite email sent via Brevo", to, messageId: result.body?.messageId });
    } catch (err) {
      logger.error({ msg: "Brevo sendInvite failed", to, error: err.message });
      throw err;
    }
  }

  static async sendPasswordChanged({ to, userName }) {
    const subject = "Your VPT password was changed";
    const html = `
      <!DOCTYPE html>
      <html>
        <body style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px;color:#111">
          <h2>Password changed</h2>
          <p style="color:#444;line-height:1.6">
            Hi ${userName}, the password for your VPT account was just changed.
          </p>
          <p style="color:#444;line-height:1.6">
            If you made this change, no action is needed.
            If you did not, please contact your organisation admin immediately.
          </p>
        </body>
      </html>
    `;

    if (!env.BREVO_API_KEY) {
      devLog(to, subject, html);
      return;
    }

    try {
      const client = getClient();
      const email = new Brevo.SendSmtpEmail();
      email.sender = sender();
      email.to = [{ email: to }];
      email.subject = subject;
      email.htmlContent = html;

      await client.sendTransacEmail(email);
      logger.info({ msg: "Password changed email sent via Brevo", to });
    } catch (err) {
      logger.error({ msg: "Brevo sendPasswordChanged failed", to, error: err.message });
      throw err;
    }
  }
}