import { defineConfig } from 'vite';
import { sentryVitePlugin } from '@sentry/vite-plugin';

// __BUILD__ : identifiant unique de chaque publication, ajouté aux adresses des fichiers
// du jeu (?v=…). Les fichiers peuvent ainsi rester en cache très longtemps dans le navigateur,
// et une nouvelle version force quand même leur mise à jour. Sert aussi de nom de version Sentry.
const BUILD = Date.now().toString(36);

// Code lisible pour Sentry : seulement si la clé SENTRY_AUTH_TOKEN est réglée (Vercel, en secret).
// Les fichiers .map sont envoyés à Sentry puis supprimés : ils ne sont jamais publiés sur le site.
// (nom accepté en majuscules ou tel que saisi sur Vercel : Sentry_Auth_Token)
const sentryToken = process.env.SENTRY_AUTH_TOKEN || process.env.Sentry_Auth_Token;

export default defineConfig({
  define: { __BUILD__: JSON.stringify(BUILD) },
  build: {
    sourcemap: sentryToken ? 'hidden' : false,
    // Phaser (≈1,4 Mo) dans son propre fichier : il ne change pas d'une publication à l'autre,
    // donc le navigateur le garde en cache et ne retélécharge que le code du jeu.
    rollupOptions: { output: { manualChunks: { phaser: ['phaser'], sentry: ['@sentry/browser'] } } },
    chunkSizeWarningLimit: 1600,
  },
  plugins: sentryToken ? [sentryVitePlugin({
    org: 'manchoco',
    project: 'ultimate-fighters',
    authToken: sentryToken,
    release: { name: BUILD },
    sourcemaps: { filesToDeleteAfterUpload: ['./dist/**/*.map'] },
    telemetry: false,
  })] : [],
});
