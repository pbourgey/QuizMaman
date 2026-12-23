// Page d'accueil : le mot de passe déchiffre la photo, puis le quiz peut commencer.
import { WRONG_PASSWORD_FIRST, WRONG_PASSWORD_NEXT } from './config';
import { decrypt } from './crypto';
import { byId } from './dom';

const STORAGE_KEY = 'dadous-mot-de-passe';

// Le stockage peut être bloqué (navigation privée) : on redemande alors le mot de passe.
function readSavedPassword(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function savePassword(password: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, password);
  } catch {
    // Tant pis, il sera redemandé à la prochaine visite.
  }
}

async function loadEncryptedPhoto(): Promise<Uint8Array<ArrayBuffer>> {
  // Revalide le cache : sinon, après un changement de mot de passe, le navigateur
  // pourrait garder quelques minutes la photo chiffrée avec l'ancien.
  const response = await fetch('./photo.enc', { cache: 'no-cache' });
  if (!response.ok) throw new Error(`photo.enc : HTTP ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

async function showPhoto(data: Uint8Array<ArrayBuffer>): Promise<void> {
  const image = new Image();
  image.alt = 'La famille des Dadous';
  image.src = URL.createObjectURL(new Blob([data]));
  await image.decode();
  const frame = byId('photo');
  frame.replaceChildren(image);
  frame.classList.add('is-open');
}

/** `onStart` est appelé au clic sur « C'est parti ! ». */
export async function initHome(onStart: () => void): Promise<void> {
  const home = byId('home');
  const form = byId<HTMLFormElement>('unlock');
  const input = byId<HTMLInputElement>('password');
  const message = byId('unlock-message');
  const submit = form.querySelector('button')!;
  const start = byId<HTMLButtonElement>('start');

  let encrypted: Uint8Array<ArrayBuffer> | null = null;
  let failures = 0;
  const tryPassword = async (password: string): Promise<boolean> => {
    encrypted ??= await loadEncryptedPhoto();
    const photo = await decrypt(encrypted, password);
    if (!photo) return false;
    await showPhoto(photo);
    savePassword(password);
    form.hidden = true;
    start.hidden = false;
    start.focus({ preventScroll: true });
    return true;
  };

  start.addEventListener('click', () => {
    home.classList.add('is-leaving');
    home.inert = true;
    onStart();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submit.disabled = true;
    message.textContent = '';
    try {
      if (!(await tryPassword(input.value))) {
        failures += 1;
        message.textContent = failures === 1 ? WRONG_PASSWORD_FIRST : WRONG_PASSWORD_NEXT;
        input.select();
      }
    } catch {
      message.textContent = "La photo n'a pas pu être chargée. Vérifie ta connexion et réessaie.";
    } finally {
      submit.disabled = false;
    }
  });

  const saved = readSavedPassword();
  const opened = saved !== null && (await tryPassword(saved).catch(() => false));
  if (!opened) {
    form.hidden = false;
    input.focus({ preventScroll: true });
  }
}
