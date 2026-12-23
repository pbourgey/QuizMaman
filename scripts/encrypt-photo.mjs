// Chiffre la photo d'accueil dans public/photo.enc.
// Utilisation : MOT_DE_PASSE="…" npm run photo -- chemin/vers/la-photo.jpg
import { readFileSync, writeFileSync } from 'node:fs';
import { encrypt, normalizePassword } from '../src/crypto.ts';

const [photo] = process.argv.slice(2);
const password = process.env.MOT_DE_PASSE ?? '';

if (!photo || normalizePassword(password).length < 12) {
  console.error('Utilisation : MOT_DE_PASSE="…" npm run photo -- chemin/vers/la-photo.jpg');
  console.error('Le mot de passe doit contenir au moins 12 lettres ou chiffres.');
  process.exit(1);
}

const encrypted = await encrypt(new Uint8Array(readFileSync(photo)), password);
writeFileSync(new URL('../public/photo.enc', import.meta.url), encrypted);
console.log(`Photo chiffrée dans public/photo.enc (${Math.round(encrypted.length / 1024)} Ko).`);
