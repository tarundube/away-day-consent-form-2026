// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  AWAY_DAY_PERIOD,
  CONSENT_PERIOD_AFTER,
  CONSENT_PERIOD_BEFORE,
  CONSENT_STATEMENTS,
} from '../consentText';
import { createConsentForm } from './form';
import {
  consentLetterOpening,
  consentPdfFilename,
  createConsentPdf,
  signatureEmployeeId,
} from './pdf';

const SIGNATURE_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

const completeForm = () => ({
  ...createConsentForm('2026-02-27'),
  fullName: 'Jane Doe',
  empId: '1234',
  address: '12 MG Road',
  signatureName: 'Jane Doe',
  signatureEmpId: '5678',
});

function buildRaw(form = completeForm(), referenceId = 'TVREF123'): string {
  const doc = createConsentPdf({
    values: form,
    signatureImage: SIGNATURE_PNG,
    referenceId,
  });
  return new TextDecoder('latin1').decode(doc.output('arraybuffer'));
}

const unescapePdfString = (value: string) =>
  value.replace(/\\([nrtbf()\\])/g, (_match, escaped: string) => {
    const replacements: Record<string, string> = {
      n: '\n',
      r: '\r',
      t: '\t',
      b: '\b',
      f: '\f',
      '(': '(',
      ')': ')',
      '\\': '\\',
    };
    return replacements[escaped] ?? escaped;
  });

/** Text drawn on the page, with wrapped lines joined back into sentences. */
function pdfText(form = completeForm()): string {
  const raw = buildRaw(form);
  const drawn: string[] = [];
  const operation = /\(((?:\\.|[^\\()])*)\)\s*Tj/g;
  let match = operation.exec(raw);
  while (match) {
    drawn.push(unescapePdfString(match[1]));
    match = operation.exec(raw);
  }
  return drawn.join(' ');
}

describe('createConsentPdf', () => {
  it('writes the whole consent letter with the traveller details', () => {
    const text = pdfText();

    expect(text).toContain('Subject: Self Consent Form');
    expect(text).toContain(
      'I Jane Doe with Employee ID 1234 working in Techverito residing at 12 MG Road.',
    );
    expect(text).toContain(`${CONSENT_PERIOD_BEFORE}${AWAY_DAY_PERIOD}${CONSENT_PERIOD_AFTER}`);
    for (const statement of CONSENT_STATEMENTS) {
      expect(text).toContain(statement);
    }
  });

  it('fills the signature block and the reference id', () => {
    const text = pdfText();

    expect(text).toContain('ELECTRONIC SIGNATURE');
    expect(text).toContain('5678');
    expect(text).toContain('27 Feb 2026');
    expect(text).toContain('Reference ID: TVREF123');
  });

  it('omits the address when none was given', () => {
    expect(consentLetterOpening({ ...completeForm(), address: '' })).toBe(
      'I Jane Doe with Employee ID 1234 working in Techverito.',
    );
    const text = pdfText({ ...completeForm(), address: '' });
    expect(text).toContain('I Jane Doe with Employee ID 1234 working in Techverito.');
    expect(text).not.toContain('residing at');
  });

  it('produces a single-page PDF document', () => {
    const raw = buildRaw();

    expect(raw.startsWith('%PDF-')).toBe(true);
    expect(raw.match(/\/Type \/Page[^s]/g)).toHaveLength(1);
    expect(raw).toContain('Jane Doe');
    expect(raw).toContain('Internal Use Only');
  });
});

describe('signatureEmployeeId', () => {
  it('prefers the signature employee id and falls back to the form one', () => {
    expect(signatureEmployeeId(completeForm())).toBe('5678');
    expect(signatureEmployeeId({ ...completeForm(), signatureEmpId: '' })).toBe('1234');
  });
});

describe('consentPdfFilename', () => {
  it('names the download after the traveller', () => {
    expect(consentPdfFilename('Jane Doe')).toBe('Techverito_AwayDay_Consent_Jane_Doe.pdf');
  });
});
