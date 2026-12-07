import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Letter } from './components/Letter';
import { SignatureFields } from './components/SignatureFields';
import { SignaturePad } from './components/SignaturePad';
import { SuccessMessage } from './components/SuccessMessage';
import { SUBMIT_LABEL } from './consentText';
import { useSignaturePad } from './hooks/useSignaturePad';
import { todayUtcDate } from './lib/date';
import { createConsentForm, type ConsentField, type ConsentFormValues } from './lib/form';
import { consentPdfFilename, createConsentPdf } from './lib/pdf';
import { createReferenceId } from './lib/reference';
import { validateConsent } from './lib/validation';

export function App() {
  const [values, setValues] = useState<ConsentFormValues>(() =>
    createConsentForm(todayUtcDate()),
  );
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const { clear: clearSignature, isBlank: isSignatureBlank } = useSignaturePad(canvasRef);

  const submitted = referenceId !== null;

  useEffect(() => {
    if (submitted) {
      successRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [submitted]);

  const handleChange =
    (field: ConsentField) => (event: ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target;
      setValues((current) => ({ ...current, [field]: value }));
    };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitted) {
      return;
    }

    const problem = validateConsent(values, !isSignatureBlank());
    if (problem) {
      alert(problem);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const nextReferenceId = createReferenceId();
    createConsentPdf({
      values,
      signatureImage: canvas.toDataURL('image/png'),
      referenceId: nextReferenceId,
    }).save(consentPdfFilename(values.fullName));
    setReferenceId(nextReferenceId);
  };

  return (
    <div className="page">
      <Header />

      <form className="body" onSubmit={handleSubmit} noValidate>
        <Letter values={values} onChange={handleChange} />

        <hr className="divider" />

        <SignaturePad canvasRef={canvasRef} onClear={clearSignature} />

        <SignatureFields values={values} onChange={handleChange} />

        <div className="submit-wrap">
          <button className="btn-submit" type="submit" disabled={submitted}>
            {SUBMIT_LABEL}
          </button>
          {referenceId && <SuccessMessage referenceId={referenceId} ref={successRef} />}
        </div>
      </form>

      <Footer />
    </div>
  );
}
