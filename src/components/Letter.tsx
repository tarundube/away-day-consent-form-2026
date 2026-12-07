import type { ChangeEvent } from 'react';
import {
  AWAY_DAY_PERIOD,
  CONSENT_PERIOD_AFTER,
  CONSENT_PERIOD_BEFORE,
  CONSENT_STATEMENTS,
  SUBJECT,
} from '../consentText';
import type { ConsentField, ConsentFormValues } from '../lib/form';

interface LetterProps {
  values: ConsentFormValues;
  onChange: (field: ConsentField) => (event: ChangeEvent<HTMLInputElement>) => void;
}

export function Letter({ values, onChange }: LetterProps) {
  return (
    <>
      <div className="letter-subject">{SUBJECT}</div>

      <p className="letter-para">
        I{' '}
        <input
          className="field-inline wide"
          id="fullName"
          placeholder="Full Name"
          value={values.fullName}
          onChange={onChange('fullName')}
        />{' '}
        with Employee ID{' '}
        <input
          className="field-inline med"
          id="empId"
          placeholder="0000"
          value={values.empId}
          onChange={onChange('empId')}
        />{' '}
        working in Techverito residing at{' '}
        <input
          className="field-inline wide"
          id="address"
          placeholder="Your address"
          value={values.address}
          onChange={onChange('address')}
        />
        .
      </p>

      <p className="letter-para">
        {CONSENT_PERIOD_BEFORE}
        <span className="highlight">{AWAY_DAY_PERIOD}</span>
        {CONSENT_PERIOD_AFTER}
      </p>

      {CONSENT_STATEMENTS.map((statement) => (
        <p className="letter-para" key={statement}>
          {statement}
        </p>
      ))}
    </>
  );
}
