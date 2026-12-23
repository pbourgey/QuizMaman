import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decrypt, encrypt, normalizePassword } from '../src/crypto';

describe('chiffrement de la photo', () => {
  it('ignore les majuscules, les accents, les espaces et les tirets', () => {
    expect(normalizePassword(' Été-à la  Plage ')).toBe('etealaplage');
  });

  it('accepte une date avec l’année sur deux ou quatre chiffres', () => {
    for (const date of ['01/02/03', '010203', '01/02/2003', '01-02-2003', '01022003']) {
      expect(normalizePassword(date)).toBe('01022003');
    }
  });

  it('se déchiffre avec le bon mot de passe seulement', async () => {
    const data = new TextEncoder().encode('une photo');
    const encrypted = await encrypt(data, 'chat-chien-lapin');
    expect(await decrypt(encrypted, 'Chat Chien LAPIN')).toEqual(data);
    expect(await decrypt(encrypted, 'chat-chien-lapins')).toBeNull();
  });

  it('ne publie pas la photo en clair', () => {
    const start = readFileSync(new URL('../public/photo.enc', import.meta.url)).subarray(0, 16).toString('latin1');
    expect(start).not.toMatch(/RIFF|WEBP|JFIF|Exif|PNG|ftyp/);
  });
});
