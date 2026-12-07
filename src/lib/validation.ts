import type { ConsentFormValues } from './form';

export const MISSING_IDENTITY_ERROR = 'Please fill in your name and Employee ID.';
export const MISSING_SIGNATURE_FIELDS_ERROR = 'Please complete the signature fields.';
export const MISSING_SIGNATURE_ERROR = 'Please draw your signature before submitting.';

/**
 * Returns the first problem with the form, in the order the traveller can fix
 * it, or null when the consent can be submitted.
 */
export function validateConsent(
  values: ConsentFormValues,
  signatureDrawn: boolean,
): string | null {
  if (!values.fullName.trim() || !values.empId.trim()) {
    return MISSING_IDENTITY_ERROR;
  }

  if (!values.signatureName.trim() || !values.signatureDate) {
    return MISSING_SIGNATURE_FIELDS_ERROR;
  }

  if (!signatureDrawn) {
    return MISSING_SIGNATURE_ERROR;
  }

  return null;
}
