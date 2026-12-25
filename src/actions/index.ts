import { ActionError, defineAction } from 'astro:actions';
import { TURNSTILE_SECRET_KEY } from 'astro:env/server';
import { looksAutomated, validateContact } from '../lib/contact';
import { sendContactEmail } from '../lib/send-contact-email';

async function verifyTurnstile(token: string, remoteIp: string | null): Promise<boolean> {
  if (!TURNSTILE_SECRET_KEY) return !import.meta.env.PROD;
  if (!token) return false;

  const body = new URLSearchParams({
    secret: TURNSTILE_SECRET_KEY,
    response: token,
  });
  if (remoteIp) {
    body.set('remoteip', remoteIp);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: controller.signal,
    });
    if (!response.ok) return false;
    const payload = (await response.json().catch(() => null)) as { success?: boolean } | null;
    return payload?.success === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const server = {
  contact: defineAction({
    accept: 'form',
    handler: async (formData, context) => {
      // Silently accept-and-drop honeypot or impossibly fast submissions.
      if (looksAutomated(formData)) {
        return { ok: true };
      }

      const token = String(formData.get('cf-turnstile-response') || '').trim();
      if (TURNSTILE_SECRET_KEY && !token) {
        throw new ActionError({
          code: 'BAD_REQUEST',
          message: 'Please complete the security verification before submitting.',
        });
      }

      const remoteIp = context.request.headers.get('cf-connecting-ip');
      const verified = await verifyTurnstile(token, remoteIp);
      if (!verified) {
        throw new ActionError({
          code: 'FORBIDDEN',
          message: 'Security verification failed. Please refresh and try again.',
        });
      }

      const validation = validateContact(formData);
      if (!validation.ok) {
        const firstMessage =
          Object.values(validation.errors)[0] || 'Please check the highlighted fields.';
        throw new ActionError({
          code: 'BAD_REQUEST',
          message: firstMessage,
        });
      }

      try {
        await sendContactEmail(validation.data);
      } catch (err) {
        console.error('Failed to send contact email:', err);
        throw new ActionError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Something went wrong while sending your message. Please email hello@jacobc.co.za directly.',
        });
      }

      return { ok: true };
    },
  }),
};
