// Chiffrement de la photo d'accueil. Le dépôt est public : seule la version
// chiffrée y est stockée. Utilisé par le site et par scripts/encrypt-photo.mjs.

const SALT_BYTES = 16;
const IV_BYTES = 12;
const ITERATIONS = 600_000;

/**
 * Ignore les majuscules, les accents, les espaces, les tirets et les barres obliques.
 * Une date avec l'année sur deux chiffres vaut la même date en 20xx : 01/02/03 = 01/02/2003.
 */
export function normalizePassword(password: string): string {
  return password
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/^(\d{4})(\d{2})$/, (_, dayMonth: string, year: string) => `${dayMonth}20${year}`);
}

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>, usage: KeyUsage): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(normalizePassword(password)),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    [usage],
  );
}

/** Résultat : sel (16 octets), vecteur d'initialisation (12 octets), puis données chiffrées. */
export async function encrypt(data: Uint8Array<ArrayBuffer>, password: string): Promise<Uint8Array<ArrayBuffer>> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await deriveKey(password, salt, 'encrypt');
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data));
  const result = new Uint8Array(SALT_BYTES + IV_BYTES + encrypted.length);
  result.set(salt, 0);
  result.set(iv, SALT_BYTES);
  result.set(encrypted, SALT_BYTES + IV_BYTES);
  return result;
}

/** Renvoie `null` si le mot de passe n'est pas le bon. */
export async function decrypt(
  data: Uint8Array<ArrayBuffer>,
  password: string,
): Promise<Uint8Array<ArrayBuffer> | null> {
  const salt = data.slice(0, SALT_BYTES);
  const iv = data.slice(SALT_BYTES, SALT_BYTES + IV_BYTES);
  const key = await deriveKey(password, salt, 'decrypt');
  try {
    const clear = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data.slice(SALT_BYTES + IV_BYTES));
    return new Uint8Array(clear);
  } catch {
    return null;
  }
}
