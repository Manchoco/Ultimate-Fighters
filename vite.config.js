import { defineConfig } from 'vite';

// __BUILD__ : identifiant unique de chaque publication, ajouté aux adresses des fichiers
// du jeu (?v=…). Les fichiers peuvent ainsi rester en cache très longtemps dans le navigateur,
// et une nouvelle version force quand même leur mise à jour.
export default defineConfig({
  define: { __BUILD__: JSON.stringify(Date.now().toString(36)) },
  build: {
    // Phaser (≈1,4 Mo) dans son propre fichier : il ne change pas d'une publication à l'autre,
    // donc le navigateur le garde en cache et ne retélécharge que le code du jeu.
    rollupOptions: { output: { manualChunks: { phaser: ['phaser'], sentry: ['@sentry/browser'] } } },
    chunkSizeWarningLimit: 1600,
  },
});
