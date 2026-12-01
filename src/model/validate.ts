/** Consultation form rules, kept pure so they can be tested without a browser. */

export interface ConsultInput {
  address: string;
  email: string;
  household: number;
}

export type ConsultErrors = Partial<Record<'address' | 'email', string>>;

/** an address or a Japanese postcode (123-4567); anything with at least three visible characters */
export const validAddress = (v: string) => v.trim().replace(/\s+/g, ' ').length >= 3;

export const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function validateConsult(input: ConsultInput, messages: { address: string; email: string }): ConsultErrors {
  const errors: ConsultErrors = {};
  if (!validAddress(input.address)) errors.address = messages.address;
  if (!validEmail(input.email)) errors.email = messages.email;
  return errors;
}

/** states of the consultation form; the dialog shows one at a time */
export type ConsultState = 'idle' | 'invalid' | 'sending' | 'success';

export function nextState(state: ConsultState, event: 'submit' | 'sent' | 'reset', errors: ConsultErrors = {}): ConsultState {
  if (event === 'reset') return 'idle';
  if (event === 'sent') return state === 'sending' ? 'success' : state;
  if (state === 'sending' || state === 'success') return state;
  return Object.keys(errors).length ? 'invalid' : 'sending';
}
