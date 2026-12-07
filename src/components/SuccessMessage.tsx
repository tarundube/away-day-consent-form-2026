import type { Ref } from 'react';
import { SUCCESS_HEADING, SUCCESS_HINT } from '../consentText';

interface SuccessMessageProps {
  referenceId: string;
  ref?: Ref<HTMLDivElement>;
}

export function SuccessMessage({ referenceId, ref }: SuccessMessageProps) {
  return (
    <div className="success" id="successBox" role="status" ref={ref}>
      <strong>{SUCCESS_HEADING}</strong>
      <span>
        Reference ID: <b id="refId">{referenceId}</b> — {SUCCESS_HINT}
      </span>
    </div>
  );
}
