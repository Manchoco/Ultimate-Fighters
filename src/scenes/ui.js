import { Sfx } from '../systems/Sfx.js';

// Polices libres (OFL), chargées dans main.js avant le démarrage du jeu
// Interface, noms, chiffres (une seule graisse chargée : 800 italique)
export const FONT = '"Barlow Condensed", Impact, sans-serif';
// Grandes annonces et titres : marqueur graffiti « street »
export const FONT_TITLE = '"Permanent Marker", "Barlow Condensed", Impact, sans-serif';
// Textes longs (récit, descriptions, aide) : droite, plus lisible
export const FONT_TEXT = '"Barlow Semi Condensed", "Barlow Condensed", sans-serif';

// Bouton texte réutilisable (souris, tactile, clavier via focus externe)
export function button(scene, x, y, label, cb, opts = {}) {
  const t = scene.add.text(x, y, label, {
    fontFamily: FONT, fontSize: `${opts.size || 38}px`, color: '#ffffff',
    backgroundColor: opts.bg || '#2a1f5ccc', padding: { x: 28, y: 10 }, stroke: '#000', strokeThickness: 3,
  }).setOrigin(0.5).setInteractive({ useHandCursor: true });
  t.on('pointerover', () => { t.setColor('#ffd23a'); });
  t.on('pointerout', () => { t.setColor(t.__focused ? '#ffd23a' : '#ffffff'); });
  t.on('pointerdown', () => { Sfx.unlock(); Sfx.select(); cb(); });
  registerNav(scene, t, cb);
  return t;
}

// ---------- Navigation clavier des menus ----------
// Chaque bouton est inscrit dans la scène ; enableKeyNav() active flèches/ZQSD + Entrée/Espace.
export function registerNav(scene, t, cb) {
  if (!scene.__btns) { scene.__btns = []; scene.events.once('shutdown', () => { scene.__btns = null; }); }
  t.__activate = () => { Sfx.unlock(); Sfx.select(); cb(); };
  scene.__btns.push(t);
}

const depthOf = (t) => (t.parentContainer ? t.parentContainer.depth : t.depth);
const shown = (t) => t.active && t.visible && (!t.parentContainer || t.parentContainer.visible);

export function enableKeyNav(scene) {
  const kb = scene.input.keyboard;
  if (!kb) return;
  let focus = null;
  const items = () => {
    const vis = (scene.__btns || []).filter(shown);
    if (!vis.length) return vis;
    const top = Math.max(...vis.map(depthOf)); // une fenêtre ouverte (aide, pause) passe devant le menu
    return vis.filter((t) => depthOf(t) === top);
  };
  const setFocus = (t) => {
    if (focus && focus.active) { focus.__focused = false; focus.setColor('#ffffff').setScale(1); }
    focus = t;
    if (t) { t.__focused = true; t.setColor('#ffd23a').setScale(1.06); }
  };
  const move = (dx, dy) => {
    const list = items();
    if (!list.length) return;
    if (!focus || !list.includes(focus)) { setFocus(list[0]); return; }
    let best = null, bestScore = Infinity;
    for (const b of list) {
      if (b === focus) continue;
      const vx = b.x - focus.x, vy = b.y - focus.y;
      const along = vx * dx + vy * dy;            // distance dans la direction voulue
      if (along <= 4) continue;
      const across = Math.abs(vx * dy - vy * dx); // écart sur le côté
      const score = along + across * 4; // préfère rester sur la même ligne ou colonne
      if (score < bestScore) { bestScore = score; best = b; }
    }
    if (best) { setFocus(best); Sfx.select(); }
  };
  const activate = () => {
    const list = items();
    if (!list.length) return;
    const t = focus && list.includes(focus) ? focus : list[0];
    t.__activate();
  };
  const keys = {
    UP: [0, -1], Z: [0, -1], W: [0, -1], DOWN: [0, 1], S: [0, 1],
    LEFT: [-1, 0], Q: [-1, 0], A: [-1, 0], RIGHT: [1, 0], D: [1, 0],
  };
  const onKey = (e) => {
    if (e.repeat) return;
    const k = e.key.length === 1 ? e.key.toUpperCase() : e.key.replace('Arrow', '').toUpperCase();
    if (keys[k]) move(...keys[k]);
    else if (k === 'ENTER' || k === ' ') activate();
  };
  kb.on('keydown', onKey);
  scene.events.once('shutdown', () => kb.off('keydown', onKey));
}

export function fullscreenButton(scene) {
  const W = scene.scale.width;
  const b = scene.add.text(W - 16, 16, '⛶', { fontFamily: 'Arial', fontSize: '30px', color: '#fff', backgroundColor: '#00000088', padding: { x: 10, y: 2 } })
    .setOrigin(1, 0).setInteractive({ useHandCursor: true }).setDepth(500);
  b.on('pointerup', () => {
    if (scene.scale.isFullscreen) scene.scale.stopFullscreen();
    else {
      scene.scale.startFullscreen();
      try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* non supporté */ }
    }
  });
  return b;
}

export function muteButton(scene) {
  const W = scene.scale.width;
  const b = scene.add.text(W - 76, 16, Sfx.isMuted() ? '🔇' : '🔊', { fontFamily: 'Arial', fontSize: '30px', backgroundColor: '#00000088', padding: { x: 8, y: 2 } })
    .setOrigin(1, 0).setInteractive({ useHandCursor: true }).setDepth(500);
  b.on('pointerdown', () => { const m = Sfx.toggleMute(scene); b.setText(m ? '🔇' : '🔊'); });
  return b;
}
