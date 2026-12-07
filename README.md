# Techverito Away Day Consent Form

A single-page web app for Techverito employees to sign the Away Day self-consent letter. The traveller fills in the letter, draws an electronic signature, and downloads a signed PDF consent form that they attach to the internal Google Form. Everything runs in the browser: there is no backend, no persistence and no account.

## Features

* Consent letter with the traveller's name, employee ID and address filled into the letter text.
* Electronic signature pad that accepts mouse and touch strokes, with a Clear button.
* Signature block with name, employee ID (falls back to the letter's employee ID) and date.
* Validation in the original order: name and employee ID, then signature name and date, then the drawn signature.
* PDF generation with jsPDF: A4 letter, framed signature image, signature fields, a `TV…` reference ID and the confidentiality footer.
* Download named `Techverito_AwayDay_Consent_<name>.pdf`, followed by an on-page confirmation with the reference ID.

## Architecture

* **React 19 + TypeScript**, built with **Vite 8** into static files (`dist/`).
* `src/App.tsx` owns the form state and the submit flow; `src/components/` renders the page (`Header`, `Letter`, `SignaturePad`, `SignatureFields`, `SuccessMessage`, `Footer`).
* `src/hooks/useSignaturePad.ts` handles canvas drawing with native mouse/touch listeners; `src/lib/` holds the PDF document, validation, reference ID and date helpers.
* `src/consentText.ts` is the single source for the letter and PDF wording.
* Styling is plain CSS in `src/consent.css`; DM Sans and DM Serif Display are self-hosted through `@fontsource`, so the page loads no third-party assets at runtime.
* The production image serves `dist/` with unprivileged nginx on port 8080.

## Requirements

* Node.js 22.12 or newer (Node 24 LTS recommended)
* Docker, for the container image

## Install, test, build

```bash
npm ci
npm test          # Vitest + Testing Library, JUnit XML in reports/junit.xml
npm run build     # type-check (tsc -b) and bundle into dist/
```

Run the development server with `npm run dev`, or preview the production build with:

```bash
npm run preview   # http://localhost:4173
```

## Run as a container

```bash
docker build -t away-day-consent-form .
docker run --rm -p 8080:8080 away-day-consent-form
```

Open http://localhost:8080. The application needs no environment variables, database or other services.

## End-to-end check

`scenarios/consent.cjs` drives the running app with Playwright (Chromium) and prints the rendered letter, the validation alerts, the signature pad state and the submitted PDF facts. Start the preview server, then:

```bash
npm run preview &
node scenarios/consent.cjs render
node scenarios/consent.cjs validation
node scenarios/consent.cjs signature
node scenarios/consent.cjs submit
```

Set `APP_URL` to point the script at a different origin (for example `APP_URL=http://localhost:8080 node scenarios/consent.cjs submit`).

## Structure

```
index.html              Vite entry document
src/                    application source, tests next to the modules they cover
scenarios/consent.cjs   Playwright end-to-end scenario script
nginx.conf              production server configuration
Dockerfile              multi-stage image: node build, nginx runtime
```
