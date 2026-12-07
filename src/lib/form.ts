export interface ConsentFormValues {
  fullName: string;
  empId: string;
  address: string;
  signatureName: string;
  signatureEmpId: string;
  signatureDate: string;
}

export type ConsentField = keyof ConsentFormValues;

export function createConsentForm(signatureDate: string): ConsentFormValues {
  return {
    fullName: '',
    empId: '',
    address: '',
    signatureName: '',
    signatureEmpId: '',
    signatureDate,
  };
}
