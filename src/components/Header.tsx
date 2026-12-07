import logoUrl from '../assets/techverito-logo.jpg';
import { DOCUMENT_TITLE } from '../consentText';

export function Header() {
  return (
    <header className="header">
      <img className="header-logo" src={logoUrl} alt="Techverito" />
      <div className="header-title">
        <h2>{DOCUMENT_TITLE}</h2>
      </div>
    </header>
  );
}
