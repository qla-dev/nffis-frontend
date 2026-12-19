import Swal, { type SweetAlertIcon, type SweetAlertOptions } from 'sweetalert2';
import { tr } from './i18n/uiText';

/**
 * Application dialogs. Native alert()/confirm() are never used: every dialog goes
 * through SweetAlert2 styled like the rest of NFFIS, with the primary (confirm)
 * button always on the right.
 */
const isDark = () => document.querySelector('[data-nffis-app]')?.classList.contains('bg-slate-950') ?? false;

function themed(options: SweetAlertOptions): SweetAlertOptions {
  const dark = isDark();
  return {
    buttonsStyling: false,
    reverseButtons: true,
    customClass: {
      container: '!z-[7500]',
      popup: `!rounded-2xl !border !p-6 !shadow-2xl ${dark ? '!border-slate-700 !bg-slate-900 !text-slate-100' : '!border-slate-200 !bg-white !text-slate-900'}`,
      title: '!text-lg !font-bold !p-0 !mb-2',
      htmlContainer: `!m-0 !text-sm ${dark ? '!text-slate-300' : '!text-slate-600'}`,
      actions: '!mt-6 !w-full !justify-end !gap-2',
      confirmButton: '!m-0 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700',
      denyButton: '!m-0 inline-flex items-center rounded-lg bg-orange-600 px-4 py-2 text-sm font-bold text-white hover:bg-orange-700',
      cancelButton: `!m-0 inline-flex items-center rounded-lg border px-4 py-2 text-sm font-bold ${dark ? 'border-slate-600 text-slate-200 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'}`,
      icon: '!mt-0 !mb-4 !scale-75',
    },
    ...options,
  };
}

export async function confirmAction({ title, text, confirmText, cancelText, icon = 'question' }: {
  title: string; text?: string; confirmText: string; cancelText?: string; icon?: SweetAlertIcon;
}): Promise<boolean> {
  const result = await Swal.fire(themed({
    title, text, icon, showCancelButton: true, focusCancel: true,
    confirmButtonText: confirmText, cancelButtonText: cancelText ?? tr('Cancel'),
  }));
  return result.isConfirmed;
}

export function showError(title: string, text?: string) {
  return Swal.fire(themed({ title, text, icon: 'error', confirmButtonText: tr('OK') }));
}

export function showWarning(title: string, text?: string) {
  return Swal.fire(themed({ title, text, icon: 'warning', confirmButtonText: tr('OK') }));
}

export function showSuccess(title: string, text?: string) {
  return Swal.fire(themed({ title, text, icon: 'success', timer: 1800, timerProgressBar: true, showConfirmButton: false }));
}

/** Asks for a short text, e.g. a rejection note; null when cancelled. */
export async function promptText({ title, text, placeholder, confirmText, required = false }: {
  title: string; text?: string; placeholder?: string; confirmText: string; required?: boolean;
}): Promise<string | null> {
  const dark = isDark();
  const result = await Swal.fire(themed({
    title, text, input: 'textarea', inputPlaceholder: placeholder, showCancelButton: true,
    confirmButtonText: confirmText, cancelButtonText: tr('Cancel'),
    inputValidator: value => (required && !value.trim() ? tr('Enter a note.') : null),
    customClass: {
      ...themed({}).customClass as Record<string, string>,
      input: `!m-0 !mt-4 !w-full !rounded-lg !border !text-sm ${dark ? '!border-slate-600 !bg-slate-950 !text-slate-100' : '!border-slate-300'}`,
      confirmButton: '!m-0 inline-flex items-center rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700',
    },
  }));
  return result.isConfirmed ? String(result.value ?? '') : null;
}
