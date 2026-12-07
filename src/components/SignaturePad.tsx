import type { RefObject } from 'react';
import { CLEAR_SIGNATURE_LABEL, SIGNATURE_HINT, SIGNATURE_LABEL } from '../consentText';

interface SignaturePadProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onClear: () => void;
}

export function SignaturePad({ canvasRef, onClear }: SignaturePadProps) {
  return (
    <>
      <div className="sig-label">{SIGNATURE_LABEL}</div>
      <div className="sig-wrapper">
        <div className="sig-toolbar">
          <span>{SIGNATURE_HINT}</span>
          <button type="button" onClick={onClear}>
            {CLEAR_SIGNATURE_LABEL}
          </button>
        </div>
        <canvas
          ref={canvasRef}
          id="sigCanvas"
          width={1200}
          height={120}
          aria-label="Signature pad"
        />
      </div>
    </>
  );
}
