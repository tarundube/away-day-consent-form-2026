import type { ChangeEvent } from 'react';
import type { ConsentField, ConsentFormValues } from '../lib/form';

interface SignatureFieldsProps {
  values: ConsentFormValues;
  onChange: (field: ConsentField) => (event: ChangeEvent<HTMLInputElement>) => void;
}

export function SignatureFields({ values, onChange }: SignatureFieldsProps) {
  return (
    <div className="sign-fields">
      <div className="sign-field">
        <label htmlFor="sigName">Name</label>
        <input
          type="text"
          id="sigName"
          placeholder="Full name"
          value={values.signatureName}
          onChange={onChange('signatureName')}
        />
      </div>
      <div className="sign-field">
        <label htmlFor="sigEmpId">Employee ID</label>
        <input
          type="text"
          id="sigEmpId"
          placeholder="0000"
          value={values.signatureEmpId}
          onChange={onChange('signatureEmpId')}
        />
      </div>
      <div className="sign-field">
        <label htmlFor="sigDate">Date</label>
        <input
          type="date"
          id="sigDate"
          value={values.signatureDate}
          onChange={onChange('signatureDate')}
        />
      </div>
    </div>
  );
}
