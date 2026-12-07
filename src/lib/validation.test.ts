import { describe, expect, it } from 'vitest';
import { createConsentForm } from './form';
import {
  MISSING_IDENTITY_ERROR,
  MISSING_SIGNATURE_ERROR,
  MISSING_SIGNATURE_FIELDS_ERROR,
  validateConsent,
} from './validation';

const filledForm = () => ({
  ...createConsentForm('2026-02-27'),
  fullName: 'Jane Doe',
  empId: '1234',
  address: '12 MG Road',
  signatureName: 'Jane Doe',
});

describe('validateConsent', () => {
  it('asks for name and employee id first, even when the signature is missing', () => {
    expect(validateConsent(createConsentForm(''), false)).toBe(MISSING_IDENTITY_ERROR);
    expect(validateConsent({ ...filledForm(), fullName: '   ' }, false)).toBe(
      MISSING_IDENTITY_ERROR,
    );
    expect(validateConsent({ ...filledForm(), empId: '  ' }, true)).toBe(MISSING_IDENTITY_ERROR);
  });

  it('asks for the signature name and date before checking the drawing', () => {
    expect(validateConsent({ ...filledForm(), signatureName: '' }, false)).toBe(
      MISSING_SIGNATURE_FIELDS_ERROR,
    );
    expect(validateConsent({ ...filledForm(), signatureDate: '' }, false)).toBe(
      MISSING_SIGNATURE_FIELDS_ERROR,
    );
  });

  it('asks for a drawn signature last', () => {
    expect(validateConsent(filledForm(), false)).toBe(MISSING_SIGNATURE_ERROR);
  });

  it('accepts a complete form, with the address optional', () => {
    expect(validateConsent(filledForm(), true)).toBeNull();
    expect(validateConsent({ ...filledForm(), address: '' }, true)).toBeNull();
  });
});
