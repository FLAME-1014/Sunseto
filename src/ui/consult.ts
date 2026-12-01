/**
 * Roof consultation: every "Check my roof" opens the same dialog. Without scripts the links fall
 * back to the consultation section (#cta), so the content path never depends on this file.
 */
import { site } from '../config/site';
import { clampHousehold, estimateLine } from '../model/pricing';
import { nextState, validAddress, validateConsult, type ConsultState } from '../model/validate';

const F = site.consultation.form;
const SEND_MS = 900;

export function initConsult() {
  const dialog = document.querySelector<HTMLDialogElement>('#consult');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const form = dialog.querySelector<HTMLFormElement>('.consult-form')!;
  const done = dialog.querySelector<HTMLElement>('.consult-done')!;
  const address = form.querySelector<HTMLInputElement>('#c-address')!;
  const email = form.querySelector<HTMLInputElement>('#c-email')!;
  const estimate = form.querySelector<HTMLElement>('[data-estimate]')!;
  const label = form.querySelector<HTMLElement>('[data-label]')!;
  const submit = form.querySelector<HTMLButtonElement>('.submit')!;
  let state: ConsultState = 'idle';
  let opener: HTMLElement | null = null;
  let timer = 0;

  const household = () => clampHousehold(Number(form.querySelector<HTMLInputElement>('input[name="household"]:checked')?.value ?? site.pricing.defaultHousehold));
  const showEstimate = () => (estimate.textContent = estimateLine(household(), site.pricing));
  const setState = (s: ConsultState) => {
    state = s;
    form.dataset.state = s;
    submit.setAttribute('aria-busy', String(s === 'sending'));
    label.textContent = s === 'sending' ? F.sending : F.submit;
    form.hidden = s === 'success';
    done.hidden = s !== 'success';
  };
  const fieldError = (input: HTMLInputElement, msg?: string) => {
    input.setAttribute('aria-invalid', String(!!msg));
    const err = document.getElementById(input.getAttribute('aria-describedby') ?? '');
    if (err) err.textContent = msg ?? '';
  };

  const open = (from: HTMLElement | null, prefill?: string) => {
    opener = from;
    clearTimeout(timer);
    setState('idle');
    if (prefill !== undefined) address.value = prefill;
    const people = document.querySelector<HTMLInputElement>('#pr-people');
    const radio = form.querySelector<HTMLInputElement>(`input[name="household"][value="${clampHousehold(Number(people?.value ?? site.pricing.defaultHousehold))}"]`);
    if (radio) radio.checked = true;
    fieldError(address);
    fieldError(email);
    showEstimate();
    if (!dialog.open) dialog.showModal();
    (address.value.trim() ? email : address).focus();
  };

  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-consult]');
    if (!a || e.defaultPrevented || (e as MouseEvent).metaKey || (e as MouseEvent).ctrlKey) return;
    e.preventDefault();
    open(a);
  });

  document.querySelectorAll<HTMLFormElement>('[data-roof-form]').forEach((rf) => {
    const input = rf.querySelector<HTMLInputElement>('input[name="address"]')!;
    const err = rf.querySelector<HTMLElement>('.form-error')!;
    const clear = () => {
      rf.removeAttribute('data-invalid');
      input.setAttribute('aria-invalid', 'false');
      err.textContent = '';
    };
    input.addEventListener('input', clear);
    rf.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validAddress(input.value)) {
        rf.setAttribute('data-invalid', '');
        input.setAttribute('aria-invalid', 'true');
        err.textContent = F.errors.address;
        input.focus();
        return;
      }
      clear();
      open(rf.querySelector('button'), input.value.trim());
    });
  });

  form.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement).name === 'household') showEstimate();
  });
  for (const input of [address, email]) input.addEventListener('input', () => input.getAttribute('aria-invalid') === 'true' && fieldError(input));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errors = validateConsult({ address: address.value, email: email.value, household: household() }, F.errors);
    fieldError(address, errors.address);
    fieldError(email, errors.email);
    const s = nextState(state, 'submit', errors);
    setState(s);
    if (s === 'invalid') return (errors.address ? address : email).focus();
    if (s !== 'sending') return;
    // concept site: nothing is sent or stored, the request only plays its states
    timer = window.setTimeout(() => {
      setState(nextState(state, 'sent'));
      dialog.querySelector<HTMLElement>('[data-done-estimate]')!.textContent = estimateLine(household(), site.pricing);
      done.focus();
    }, SEND_MS);
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || (e.target as HTMLElement).closest('[data-close]')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    clearTimeout(timer);
    if (state === 'success') form.reset();
    setState('idle');
    opener?.focus();
  });
}
