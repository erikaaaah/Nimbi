import type { AuthError } from '@supabase/supabase-js';

/**
 * Turns a Supabase Auth error into plain words for the person in front of the screen.
 * Codes: https://supabase.com/docs/guides/auth/debugging/error-codes
 */
export function authMessage(error: AuthError | Error): string {
  const code = 'code' in error ? error.code : undefined;
  switch (code) {
    case 'user_already_exists':
    case 'email_exists':
      return 'There’s already an account with this email. Log in instead.';
    case 'weak_password':
      return 'Pick a stronger password: at least 8 characters, and not one that’s easy to guess.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Too many tries in a row. Wait a minute, then try again.';
    case 'otp_expired':
      return 'That code has expired or doesn’t match. Check it, or send a new one.';
    case 'invalid_credentials':
      return 'That email and password don’t match.';
    case 'email_not_confirmed':
      return 'Confirm your email first. We’ve sent you a new code.';
    case 'same_password':
      return 'Pick a password you haven’t used here before.';
    case 'email_address_invalid':
      return 'Enter an email like name@example.com';
  }
  if (/network|fetch/i.test(error.message)) return 'Can’t reach Hallola. Check your connection and try again.';
  return error.message;
}
