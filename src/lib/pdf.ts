import { jsPDF } from 'jspdf';
import {
  COMPANY_NAME,
  CONFIDENTIAL_NOTICE,
  CONSENT_PERIOD_AFTER,
  CONSENT_PERIOD_BEFORE,
  CONSENT_STATEMENTS,
  DOCUMENT_TITLE,
  SUBJECT,
  AWAY_DAY_PERIOD,
} from '../consentText';
import { formatConsentDate } from './date';
import type { ConsentFormValues } from './form';

export interface ConsentPdfInput {
  values: ConsentFormValues;
  /** PNG data URL of the signature canvas. */
  signatureImage: string;
  referenceId: string;
}

const PAGE_WIDTH = 210;
const PAGE_MARGIN = 25;
const TEXT_WIDTH = PAGE_WIDTH - PAGE_MARGIN * 2;

const INK = [26, 26, 46] as const;
const BODY = [51, 51, 51] as const;
const RULE = [220, 218, 210] as const;
const MUTED = [140, 140, 140] as const;
const FAINT = [160, 160, 160] as const;

export function consentPdfFilename(fullName: string): string {
  return `Techverito_AwayDay_Consent_${fullName.replace(/\s+/g, '_')}.pdf`;
}

/** The employee id shown in the signature block: the traveller may leave it blank. */
export function signatureEmployeeId(values: ConsentFormValues): string {
  return values.signatureEmpId || values.empId;
}

/** The opening letter sentence, with the optional address only when one was given. */
export function consentLetterOpening(values: ConsentFormValues): string {
  const address = values.address ? ` residing at ${values.address}` : '';
  return `I ${values.fullName} with Employee ID ${values.empId} working in ${COMPANY_NAME}${address}.`;
}

export function createConsentPdf({
  values,
  signatureImage,
  referenceId,
}: ConsentPdfInput): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  doc.setFillColor(...INK);
  doc.rect(0, 0, PAGE_WIDTH, 28, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text(COMPANY_NAME, PAGE_MARGIN, 12);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(160, 168, 192);
  doc.text(DOCUMENT_TITLE, PAGE_WIDTH - PAGE_MARGIN, 18, { align: 'right' });

  let y = 38;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text(SUBJECT, PAGE_WIDTH / 2, y, { align: 'center' });
  y += 3;
  doc.setDrawColor(...RULE);
  doc.line(PAGE_MARGIN, y, PAGE_WIDTH - PAGE_MARGIN, y);
  y += 8;

  const bodyText = (text: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(...BODY);
    const lines = doc.splitTextToSize(text, TEXT_WIDTH) as string[];
    doc.text(lines, PAGE_MARGIN, y);
    y += lines.length * 5.5 + 4;
  };

  y += 1;
  bodyText(consentLetterOpening(values));
  bodyText(`${CONSENT_PERIOD_BEFORE}${AWAY_DAY_PERIOD}${CONSENT_PERIOD_AFTER}`);
  CONSENT_STATEMENTS.forEach(bodyText);
  y += 4;

  doc.setDrawColor(...RULE);
  doc.line(PAGE_MARGIN, y, PAGE_WIDTH - PAGE_MARGIN, y);
  y += 7;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text('ELECTRONIC SIGNATURE', PAGE_MARGIN, y);
  y += 5;

  const signatureBoxHeight = 22;
  doc.setDrawColor(200, 198, 190);
  doc.setFillColor(250, 250, 248);
  doc.rect(PAGE_MARGIN, y, TEXT_WIDTH, signatureBoxHeight, 'FD');
  doc.addImage(
    signatureImage,
    'PNG',
    PAGE_MARGIN + 2,
    y + 1,
    TEXT_WIDTH - 4,
    signatureBoxHeight - 2,
  );
  y += signatureBoxHeight + 8;

  const columnWidth = TEXT_WIDTH / 3;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text('NAME', PAGE_MARGIN, y);
  doc.text('EMPLOYEE ID', PAGE_MARGIN + columnWidth, y);
  doc.text('DATE', PAGE_MARGIN + columnWidth * 2, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...INK);
  doc.text(values.signatureName || '', PAGE_MARGIN, y);
  doc.text(signatureEmployeeId(values), PAGE_MARGIN + columnWidth, y);
  doc.text(formatConsentDate(values.signatureDate), PAGE_MARGIN + columnWidth * 2, y);
  y += 3;

  doc.setDrawColor(180, 180, 180);
  doc.line(PAGE_MARGIN, y, PAGE_MARGIN + columnWidth - 4, y);
  doc.line(PAGE_MARGIN + columnWidth, y, PAGE_MARGIN + columnWidth * 2 - 4, y);
  doc.line(PAGE_MARGIN + columnWidth * 2, y, PAGE_MARGIN + TEXT_WIDTH, y);
  y += 10;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(...FAINT);
  doc.text(`Reference ID: ${referenceId}`, PAGE_WIDTH / 2, y, { align: 'center' });

  doc.setFillColor(242, 240, 235);
  doc.rect(0, 285, PAGE_WIDTH, 12, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(180, 180, 180);
  doc.text(COMPANY_NAME, PAGE_MARGIN, 292);
  doc.text(CONFIDENTIAL_NOTICE, PAGE_WIDTH - PAGE_MARGIN, 292, { align: 'right' });

  return doc;
}
