'use strict';
const { chromium } = require('playwright-core');
const fs = require('fs');

const BASE = process.env.APP_URL || 'http://127.0.0.1:4173/';
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const print = (v) => { console.log(JSON.stringify(v, null, 1)); };

async function setup(browser) {
  const page = await browser.newPage();
  const dialogs = [];
  page.on('dialog', async (d) => { dialogs.push(d.message()); await d.dismiss(); });
  const downloads = [];
  page.on('download', (d) => { downloads.push(d); });
  await page.goto(BASE, { waitUntil: 'load' });
  await page.locator('.btn-submit').waitFor({ state: 'visible' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  return { page, dialogs, downloads };
}

async function fill(page, fields) {
  for (const [selector, value] of Object.entries(fields)) {
    await page.fill(selector, value);
  }
}

async function draw(page) {
  const canvas = page.locator('#sigCanvas');
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  if (!box) throw new Error('signature canvas is not visible');
  await page.mouse.move(box.x + 40, box.y + box.height / 2);
  await page.mouse.down();
  for (let i = 1; i <= 12; i += 1) {
    await page.mouse.move(box.x + 40 + i * 8, box.y + box.height / 2 + (i % 2 ? -12 : 12));
  }
  await page.mouse.up();
}

const signed = (page) => page.evaluate(() => {
  const canvas = document.getElementById('sigCanvas');
  const ctx = canvas.getContext('2d');
  return ctx.getImageData(0, 0, canvas.width, canvas.height).data.some((v) => v !== 0);
});

async function render(page) {
  return {
    title: await page.title(),
    lang: await page.evaluate(() => document.documentElement.lang),
    headerTitle: norm(await page.locator('.header-title h2').innerText()),
    subject: norm(await page.locator('.letter-subject').innerText()),
    paragraphs: await page.locator('.letter-para').evaluateAll((els) =>
      els.map((e) => e.innerText.replace(/\s+/g, ' ').trim())),
    letterFields: await page.locator('.field-inline').evaluateAll((els) =>
      els.map((e) => ({ id: e.id, placeholder: e.getAttribute('placeholder'), className: e.className }))),
    signLabels: await page.locator('.sign-field label').evaluateAll((els) =>
      els.map((e) => e.innerText.trim())),
    signInputs: await page.locator('.sign-field input').evaluateAll((els) =>
      els.map((e) => ({ id: e.id, type: e.type, placeholder: e.getAttribute('placeholder') }))),
    toolbarHint: norm(await page.locator('.sig-toolbar span').innerText()),
    clearLabel: norm(await page.locator('.sig-toolbar button').innerText()),
    submitLabel: norm(await page.locator('.btn-submit').innerText()),
    footer: norm(await page.locator('.footer').innerText()),
    logo: await page.locator('.header img').evaluate((img) => ({
      alt: img.getAttribute('alt'),
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    })),
    canvas: await page.locator('#sigCanvas').evaluate((c) => ({ width: c.width, height: c.height })),
    dateIsTodayUTC: await page.evaluate(() =>
      document.getElementById('sigDate').value === new Date().toISOString().slice(0, 10)),
  };
}

async function validation(page, dialogs, downloads) {
  await page.click('.btn-submit');
  await page.waitForTimeout(150);
  const empty = dialogs.slice();

  await page.fill('#fullName', 'Jane Doe');
  await page.click('.btn-submit');
  await page.waitForTimeout(150);
  const onlyName = dialogs.slice(-1);

  await page.fill('#empId', '1234');
  await page.click('.btn-submit');
  await page.waitForTimeout(150);
  const noSignatureName = dialogs.slice(-1);

  await page.fill('#sigName', 'Jane Doe');
  await page.click('.btn-submit');
  await page.waitForTimeout(150);
  const notDrawn = dialogs.slice(-1);

  return {
    empty,
    onlyName,
    noSignatureName,
    notDrawn,
    totalDialogs: dialogs.length,
    downloads: downloads.length,
    successVisible: await page.locator('#successBox').isVisible(),
    buttonDisabled: await page.locator('.btn-submit').isDisabled(),
  };
}

async function signature(page) {
  const signedBefore = await signed(page);
  await draw(page);
  const signedAfterDraw = await signed(page);
  await page.click('.sig-toolbar button');
  await page.waitForTimeout(100);
  const signedAfterClear = await signed(page);
  await draw(page);
  const signedAfterSecondDraw = await signed(page);
  return { signedBefore, signedAfterDraw, signedAfterClear, signedAfterSecondDraw };
}

async function submit(page, dialogs, downloads) {
  await fill(page, {
    '#fullName': 'Jane Doe',
    '#empId': '1234',
    '#address': '12 MG Road',
    '#sigName': 'Jane Doe',
    '#sigEmpId': '5678',
    '#sigDate': '2026-02-27',
  });
  await draw(page);

  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 30000 }),
    page.click('.btn-submit'),
  ]);
  await download.saveAs('/tmp/consent-under-test.pdf');
  const buf = fs.readFileSync('/tmp/consent-under-test.pdf');
  const raw = buf.toString('latin1');
  const refId = (await page.locator('#refId').innerText()).trim();
  const successText = norm(await page.locator('#successBox').innerText());

  return {
    filename: download.suggestedFilename(),
    pdf: {
      magic: raw.slice(0, 5),
      pages: (raw.match(/\/Type \/Page[^s]/g) || []).length,
      nonEmpty: buf.length > 1000,
      hasSubject: raw.includes('Subject: Self Consent Form'),
      hasName: raw.includes('Jane Doe'),
      hasEmployeeId: raw.includes('1234'),
      hasAddress: raw.includes('12 MG Road'),
      hasSignatureEmployeeId: raw.includes('5678'),
      hasDate: raw.includes('27 Feb 2026'),
      hasSignatureLabel: raw.includes('ELECTRONIC SIGNATURE'),
      hasConfidentialFooter: raw.includes('Internal Use Only'),
      hasReference: /Reference ID: TV[0-9A-Z]+/.test(raw),
      referenceMatchesUi: raw.includes('Reference ID: ' + refId),
    },
    success: {
      visible: await page.locator('#successBox').isVisible(),
      text: successText.replace(/TV[0-9A-Z]+/, 'TV<REF>'),
      refFormatOk: /^TV[0-9A-Z]+$/.test(refId),
      buttonDisabled: await page.locator('.btn-submit').isDisabled(),
    },
    downloads: downloads.length,
    dialogs,
  };
}

(async () => {
  const mode = process.argv[2];
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const { page, dialogs, downloads } = await setup(browser);
    let result;
    if (mode === 'render') result = await render(page);
    else if (mode === 'validation') result = await validation(page, dialogs, downloads);
    else if (mode === 'signature') result = await signature(page);
    else if (mode === 'submit') result = await submit(page, dialogs, downloads);
    else throw new Error('unknown mode: ' + mode);
    print(result);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
