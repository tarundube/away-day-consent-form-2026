import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import {
  MISSING_IDENTITY_ERROR,
  MISSING_SIGNATURE_ERROR,
  MISSING_SIGNATURE_FIELDS_ERROR,
} from './lib/validation';

const { savePdf } = vi.hoisted(() => ({ savePdf: vi.fn() }));

vi.mock('./lib/pdf', () => ({
  consentPdfFilename: (fullName: string) =>
    `Techverito_AwayDay_Consent_${fullName.replace(/\s+/g, '_')}.pdf`,
  createConsentPdf: () => ({ save: savePdf }),
}));

let signaturePixels = new Uint8ClampedArray([0, 0, 0, 0]);

const canvasContext = {
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
  clearRect: vi.fn(),
  getImageData: () => ({ data: signaturePixels }),
};

function fill(id: string, value: string) {
  fireEvent.change(document.getElementById(id) as HTMLInputElement, { target: { value } });
}

function submit() {
  fireEvent.click(screen.getByRole('button', { name: 'Submit & Download PDF' }));
}

function fillEveryField() {
  fill('fullName', 'Jane Doe');
  fill('empId', '1234');
  fill('address', '12 MG Road');
  fill('sigName', 'Jane Doe');
  fill('sigEmpId', '5678');
  fill('sigDate', '2026-02-27');
}

beforeEach(() => {
  signaturePixels = new Uint8ClampedArray([0, 0, 0, 0]);
  savePdf.mockClear();
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(canvasContext as never);
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,sig');
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App', () => {
  it('pre-fills the signature date with today', () => {
    render(<App />);

    expect((document.getElementById('sigDate') as HTMLInputElement).value).toBe(
      new Date().toISOString().slice(0, 10),
    );
  });

  it('asks for name and employee id before generating anything', () => {
    render(<App />);

    submit();

    expect(window.alert).toHaveBeenCalledWith(MISSING_IDENTITY_ERROR);
    expect(savePdf).not.toHaveBeenCalled();
    expect(document.getElementById('successBox')).toBeNull();
  });

  it('walks the traveller through the remaining validation steps', () => {
    render(<App />);
    fill('fullName', 'Jane Doe');
    fill('empId', '1234');

    submit();
    expect(window.alert).toHaveBeenLastCalledWith(MISSING_SIGNATURE_FIELDS_ERROR);

    fill('sigName', 'Jane Doe');
    submit();
    expect(window.alert).toHaveBeenLastCalledWith(MISSING_SIGNATURE_ERROR);
    expect(savePdf).not.toHaveBeenCalled();
  });

  it('saves the PDF, shows the reference id and locks the button', () => {
    render(<App />);
    fillEveryField();
    signaturePixels = new Uint8ClampedArray([0, 0, 0, 255]);

    submit();

    expect(window.alert).not.toHaveBeenCalled();
    expect(savePdf).toHaveBeenCalledWith('Techverito_AwayDay_Consent_Jane_Doe.pdf');
    expect(document.getElementById('successBox')).toBeVisible();
    expect(document.getElementById('refId')?.textContent).toMatch(/^TV[0-9A-Z]+$/);
    expect(screen.getByRole('button', { name: 'Submit & Download PDF' })).toBeDisabled();
  });
});
