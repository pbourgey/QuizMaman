import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Chemins relatifs : le site fonctionne aussi dans un sous-dossier (GitHub Pages : /QuizMaman/).
  base: './',
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
