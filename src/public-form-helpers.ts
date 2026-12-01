import { validEmail, validPhone } from '../shared/booking-rules.js';
import { CODE_KEY, readPreference, validCouponCode } from '../shared/coupon-presentation.js';
import type { DeviceBrand } from './deviceCatalog';

export type ContactField = 'name' | 'phone' | 'email';
export type ContactErrorKey = 'nameError' | 'phoneError' | 'emailError';

// Return message keys so validation follows a language change without losing input.
export function contactFieldErrors(values: Record<ContactField, string>): Record<ContactField, ContactErrorKey | ''> {
  return {
    name: values.name.trim() && values.name.trim().length <= 120 ? '' : 'nameError',
    phone: validPhone(values.phone.trim()) ? '' : 'phoneError',
    email: validEmail(values.email.trim()) ? '' : 'emailError',
  };
}

export function savedRepairCoupon(read: (key: string) => string = readPreference): string {
  // Accept current and legacy coupons; the server still checks eligibility at redemption.
  for (const key of [CODE_KEY, 'cellztech-sep26-coupon-code']) {
    const code = read(key);
    if (validCouponCode(code)) return code;
  }
  return '';
}

export function initialBookingSelection(params: URLSearchParams, catalog: DeviceBrand[], issues: string[]) {
  const brand = catalog.find(item => item.brand === params.get('brand')) || catalog[0];
  const match = brand.series.flatMap(series => series.models.map(model => ({ model, series: series.name }))).find(item => item.model === params.get('model'));
  const series = brand.series.find(item => item.name === params.get('series'));
  return {
    device: brand.brand,
    series: match?.series || series?.name || brand.series[0]?.name || '',
    model: match?.model || '',
    issue: issues.includes(params.get('issue') || '') ? params.get('issue')! : '',
  };
}
