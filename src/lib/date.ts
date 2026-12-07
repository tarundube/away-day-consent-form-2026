/** Today's date in the UTC calendar, the way a date input stores it. */
export function todayUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** ISO date (YYYY-MM-DD) rendered as `27 Feb 2026`; empty when no date was picked. */
export function formatConsentDate(isoDate: string): string {
  if (!isoDate) {
    return '';
  }
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
