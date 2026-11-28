# Journal des changements

Chaque publication sur `main` est mise en ligne automatiquement par Vercel.
Pour revenir à une version précédente : tableau de bord Vercel → Deployments → choisir la version → « Promote to Production » (ou `git revert` du commit puis push).

## 2026-11-28 (soir)
- Menus jouables au clavier : flèches ou ZQSD pour choisir, Entrée ou Espace pour valider (accueil, défis, résultats, pause).
- Phaser est servi dans un fichier séparé : il reste en cache entre deux mises à jour, seul le code du jeu (≈45 Ko) est retéléchargé.
- Signalement des plantages avec Sentry (actif dès que `VITE_SENTRY_DSN` est réglée sur Vercel ; 10 envois max par partie, aucune donnée personnelle).
- Code lisible envoyé à Sentry à chaque publication si `SENTRY_AUTH_TOKEN` est réglée sur Vercel (les fichiers .map ne sont jamais publiés).
- En-têtes de sécurité ajoutés (X-Content-Type-Options, Referrer-Policy, Permissions-Policy).

## 2026-11-28
- Typographie : Permanent Marker (annonces), Barlow Condensed (interface), Barlow Semi Condensed (textes longs).
- Effets d'impact Kenney Particle Pack et sons de coups Kenney Impact Sounds (CC0).
- Corrigés : blocage du combat suivant par le fondu de la musique, mode muet non conservé après rechargement.

## 2026-11-22
- Chargements rapides : démarrage léger et téléchargement à la demande.
- Difficulté revue et IA qui s'adapte au joueur.
- Personnalités, prises, garde qui cède, ruée, roulade et plein écran automatique.
- Musique coupé-décalé originale et voix d'annonceur personnalisable.
- Mode Histoire, boss final Kôrô et Ahou la Nuit.
- Arènes vivantes : ambiances, animations de décor et objets cassables.
- Combos, score, entraînement, défis et tenues débloquables.
- 24 coups spéciaux uniques.

## 2026-11-21
- Personnages articulés et physique réaliste.
- Première version : jeu de combat 2D navigateur (PC + mobile).
