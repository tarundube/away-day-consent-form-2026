import { COMPANY_NAME, CONFIDENTIAL_NOTICE } from '../consentText';

export function Footer() {
  return (
    <footer className="footer">
      <span>{COMPANY_NAME}</span>
      <span>{CONFIDENTIAL_NOTICE}</span>
    </footer>
  );
}
