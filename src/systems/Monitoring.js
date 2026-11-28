import * as Sentry from '@sentry/browser';

// Signalement des plantages chez les joueurs (Sentry).
// L'adresse du projet (DSN) vient de la variable VITE_SENTRY_DSN, réglée sur Vercel.
// Sans elle (développement local, aperçu), rien n'est envoyé.
const DSN = import.meta.env.VITE_SENTRY_DSN;
const MAX_EVENTS = 10; // une erreur dans la boucle du jeu se répète 60 fois/s : on plafonne par partie
let sent = 0;
let game = null;

export function initMonitoring() {
  if (!DSN) return;
  Sentry.init({
    dsn: DSN,
    release: __BUILD__,
    environment: import.meta.env.MODE,
    sendDefaultPii: false, // pas d'adresse IP ni de données personnelles
    ignoreErrors: [
      'ResizeObserver loop', // bruit des navigateurs, sans effet sur le jeu
      'The play() request was interrupted',
      'NotAllowedError', // plein écran / son refusés par le navigateur sans geste du joueur
    ],
    denyUrls: [/^chrome-extension:\/\//, /^moz-extension:\/\//, /^safari-extension:\/\//],
    beforeSend(event) {
      if (sent >= MAX_EVENTS) return null;
      sent++;
      try {
        // Contexte utile pour reproduire : écran en cours et mode de jeu
        const scenes = game?.scene.getScenes(true).map((s) => s.sys.settings.key).filter((k) => k !== 'Loader');
        event.tags = { ...event.tags, scene: scenes?.join('+') || 'boot' };
        const fight = game?.scene.getScene('Fight');
        if (fight?.cfg) event.extra = { ...event.extra, mode: fight.cfg.mode, p1: fight.cfg.p1, p2: fight.cfg.p2, stage: fight.cfg.stage };
      } catch (e) { /* le contexte est facultatif */ }
      return event;
    },
  });
}

export function attachGame(g) { game = g; }
