'use strict';

const formCard = document.querySelector('#form-card');
const form = document.querySelector('#service-form');
const device = document.querySelector('#device');
const model = document.querySelector('#model');
const serial = document.querySelector('#serial');
const details = document.querySelector('#details');
const symptoms = [...document.querySelectorAll('#symptom-options input')];
const formError = document.querySelector('#form-error');
const physical = document.querySelector('#physical');
const photoArea = document.querySelector('#photo-area');
const photo = document.querySelector('#photo');
const preview = document.querySelector('#photo-preview');
const photoStatus = document.querySelector('#photo-status');
const draft = document.querySelector('#draft');
const draftText = document.querySelector('#draft-text');
const draftMail = document.querySelector('#draft-mail');
const attachmentNote = document.querySelector('#attachment-note');
const copyStatus = document.querySelector('#copy-status');
let previewUrl;

function showForm() {
  form.hidden = false;
  draft.hidden = true;
}

function clearPhoto() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = undefined;
  preview.removeAttribute('src');
  preview.hidden = true;
  photoStatus.textContent = '';
}

physical.addEventListener('change', () => {
  photoArea.hidden = !physical.checked;
  if (photoArea.hidden) {
    photo.value = '';
    clearPhoto();
  }
});

photo.addEventListener('change', () => {
  clearPhoto();
  const file = photo.files[0];
  if (!file) return;
  if (file.type && !file.type.startsWith('image/')) {
    photo.value = '';
    photoStatus.textContent = 'Odaberite slikovnu datoteku.';
    return;
  }
  previewUrl = URL.createObjectURL(file);
  preview.src = previewUrl;
});
preview.addEventListener('load', () => {
  if (!previewUrl) return;
  preview.hidden = false;
  photoStatus.textContent = 'Fotografija je spremna za ručno prilaganje.';
});
preview.addEventListener('error', () => {
  if (!previewUrl) return;
  clearPhoto();
  photo.value = '';
  photoStatus.textContent = 'Pregled nije dostupan za ovu datoteku. Probajte JPG ili PNG.';
});

document.querySelectorAll('[data-device]').forEach((link) => link.addEventListener('click', () => {
  device.value = link.dataset.device;
  showForm();
}));
model.addEventListener('input', () => model.setCustomValidity(''));
[...symptoms, details].forEach((control) => control.addEventListener('input', () => { formError.textContent = ''; }));
formCard.hidden = false;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const modelName = model.value.trim();
  model.setCustomValidity(modelName ? '' : 'Unesite marku i model uređaja.');
  if (!form.reportValidity()) return;

  const chosen = symptoms.filter((input) => input.checked).map((input) => input.value);
  const description = details.value.trim();
  if (!chosen.length && !description) {
    formError.textContent = 'Označite simptom ili ukratko opišite zahtjev.';
    details.focus();
    return;
  }

  const lines = ['Pozdrav, javljam se zbog servisa uređaja.', '', `Uređaj: ${device.value}`, `Marka i model: ${modelName}`];
  if (serial.value.trim()) lines.push(`Serijski broj: ${serial.value.trim()}`);
  if (chosen.length) lines.push(`Simptomi ili razlog upita: ${chosen.join(', ')}`);
  if (description) lines.push(`Detalji: ${description}`);
  const hasPhoto = physical.checked && Boolean(previewUrl) && !preview.hidden;
  if (hasPhoto) lines.push('Fotografiju oštećenja priložit ću u e-mailu.');
  lines.push('', 'Molim vas za informaciju o sljedećem koraku. Hvala!');

  draftText.textContent = lines.join('\n');
  const subject = `Upit za servis · ${device.value} · ${modelName}`;
  draftMail.href = `mailto:info@systemone.ba?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
  attachmentNote.hidden = !hasPhoto;
  copyStatus.textContent = '';
  form.hidden = true;
  draft.hidden = false;
  draft.querySelector('h3').focus();
});

document.querySelector('#edit').addEventListener('click', () => {
  showForm();
  device.focus();
});
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draftText.textContent);
    copyStatus.textContent = 'Tekst upita je kopiran.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(draftText);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = 'Tekst je označen za kopiranje.';
  }
});

const map = document.querySelector('#map');
const mapCanvas = document.querySelector('#map-canvas');
map.addEventListener('toggle', () => {
  if (!map.open || mapCanvas.childElementCount) return;
  const iframe = document.createElement('iframe');
  iframe.title = 'System One, Azize Šaćirbegović 80c';
  iframe.src = 'https://www.openstreetmap.org/export/embed.html?bbox=18.3705%2C43.8450%2C18.3820%2C43.8513&layer=mapnik&marker=43.8481528%2C18.3762865';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  mapCanvas.append(iframe);
});
