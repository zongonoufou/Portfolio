# Rapport de vérification

## Révision v3 — administration et appels à participation (6 décembre 2026)

**Livré**

- Espace d’administration local (`npm run dev` → `/admin.html`) : profil, contact, photo, CV, parcours, certifications, projets (CRUD complet + images), appels à participation, write-ups. Validation avant écriture, sauvegardes automatiques, `Ctrl + S`, alerte en cas de fermeture avec modifications non enregistrées.
- Projets déplacés dans `src/data/projects.json` ; numérotation automatique.
- Section publique **Appels à participation** (« Collaborer » dans le menu) : statuts, date limite automatique, sélection du profil, candidature via le formulaire pré-rempli, encart « Proposer un projet », archive des appels clôturés.
- Correctif : animation d’apparition robuste au double montage de React en développement.
- En-tête à 6 liens sans retour à la ligne entre 901 et 1 180 px (bouton raccourci en « Contact »).

**Vérifié**

- `npm run build` réussi ; `dist/` ne contient ni `admin.html` ni l’API (test automatisé).
- `RUN_LIGHTHOUSE=1 npm run test:e2e` : **29 / 29 tests réussis**, axe-core WCAG 2.1 AA sans violation (incluant la nouvelle section, thèmes sombre et clair).
- Parcours complet testé dans un navigateur automatisé puis **annulé** (données d’origine restaurées) : saisie, erreur de validation bloquante, ajout d’une certification, création d’un appel ouvert avec deux profils, envoi d’une image, enregistrement, mise à jour du site, candidature pré-remplie avec le profil choisi.
- API : 401 sans clé ou avec une fausse clé, 403 pour une origine étrangère.
- Aucun débordement horizontal de l’administration ni du site à 390 px.
- Lighthouse mobile local : Performance 93 · Accessibilité 100 · Bonnes pratiques 100 · SEO 100. Le score de performance varie d’une mesure à l’autre dans cet environnement (97 lors de la révision v2).

---

## Révision v2 — finitions (6 décembre 2026)

**Changements livrés**

- Hero : entrée chorégraphiée du titre et des actions, reflet animé sur « Digital Solutions », effet de profondeur de l’illustration au survol (pointeur fin uniquement), ligne de balayage discrète, indicateur de défilement animé.
- Nouvelle bande **BUILD / CONNECT / SECURE** sous le Hero : les trois messages clés du profil, la sécurité étant explicitement marquée « en progression ».
- Projets : FATCON mis en avant en grand format (rôle + approche), trois cartes en grille, badge d’état réel sur chaque carte, images non rognées (ratio 1000 × 620 respecté).
- Micro-interactions : projecteur qui suit le curseur sur les cartes projets, compétences et piliers ; barre de progression de lecture dans l’en-tête ; transition d’entrée des fiches projet.
- Navigation : « Parcours » ajouté au menu principal.
- Mobile : le bouton **Contact Me** du Hero, auparavant masqué sous 900 px, est de nouveau affiché.
- Formulaire : envoi réel optionnel via Formspree ou Web3Forms (`site.json › contactForm`), états envoi / succès / erreur, honeypot anti-robots, repli vers le brouillon. Mode brouillon conservé tant que rien n’est configuré.
- Certifications : compteurs par statut affichés dès qu’une entrée existe ; panneau ouvert automatiquement dans ce cas.
- Aperçu : `vite preview` accepte les hôtes de proxy (Codespaces, etc.).
- `prefers-reduced-motion` : toutes les nouvelles animations sont désactivées.

**Vérifications de cette révision**

- `npm run build` : réussi (TypeScript compris). JS ≈ 91 Ko gzip, CSS ≈ 16 Ko gzip.
- `RUN_LIGHTHOUSE=1 npm run test:e2e` : **25 / 25 tests réussis**, axe-core WCAG 2.1 AA sans violation (sombre, clair, mobile, quatre fiches, menu, dialogue).
- Les audits axe attendent désormais la fin des animations d’entrée avant de mesurer les contrastes.
- Envoi du formulaire testé avec un service Formspree simulé (interception réseau) : charge utile correcte, état « Envoi en cours », succès, réinitialisation, erreur 500 correctement signalée et repli vers le brouillon fonctionnel. L’envoi vers un vrai compte Formspree / Web3Forms n’a pas pu être testé faute d’identifiant.
- Aucun débordement horizontal à 390 px ; contrôle visuel desktop 1440 px, tablette 820 px et mobile 390 px.
- Lighthouse mobile local (12.8.2) : **Performance 97 · Accessibilité 100 · Bonnes pratiques 100 · SEO 100** — FCP 1,6 s, LCP 2,1 s, TBT 140 ms, CLS 0. Mesure locale, variable selon l’hébergement.

---

## Version initiale

**Date : 6 décembre 2026.**

Les résultats ci-dessous concernent le site effectivement construit et testé dans l’environnement local de livraison. Ils ne constituent ni une certification d’accessibilité ni une garantie de score après hébergement.

## 1. Compilation

- `npm install` : terminé sans vulnérabilité connue signalée par npm lors de cette installation.
- `npm run build` : **réussi**, vérification TypeScript comprise.
- Vite produit le site statique dans `dist/`.
- Sur le dernier build : JavaScript principal environ **89,0 Ko gzip**, CSS environ **13,4 Ko gzip**. Ces tailles sont des mesures du portfolio, pas des performances revendiquées pour les projets présentés.
- Aucune dépendance à un backend, une clé API ou une base de données.

## 2. Tests fonctionnels et responsive

Dernière exécution complète :

```text
npm run build && RUN_LIGHTHOUSE=1 npm run test:e2e
25 tests réussis, audit Lighthouse inclus
0 échec
```

Sans la variable `RUN_LIGHTHOUSE=1`, la suite exécute 24 tests et ignore uniquement l’audit Lighthouse facultatif. La dernière exécution complète a bien inclus cet audit ; résultats en section 4.

### Interactions vérifiées

| Vérification | Résultat |
| --- | --- |
| Message principal exact du Hero | Réussi |
| Affichage des quatre projets | Réussi |
| Filtres Tous / Backend & IA / Cybersécurité / Product design | Réussi |
| Accès direct aux quatre URL de fiches | Réussi |
| Détails : rôle, contexte, approche, contributions et état | Réussi |
| Retour aux projets et navigation vers les sections | Réussi |
| Prise de contact préremplie depuis une fiche | Réussi |
| Navigation des onglets Lab à la souris | Réussi |
| Navigation clavier du Lab : flèches, Home et End pris en charge | Réussi |
| Accordéon des certifications et états vides honnêtes | Réussi |
| Thème clair / sombre et persistance après rechargement | Réussi |
| Menu mobile, focus initial, fermeture par Échap et fermeture après navigation | Réussi |
| Validation des champs du formulaire | Réussi |
| Fenêtre de préparation du contact, sans faux état « envoyé » | Réussi |
| Génération, nom et contenu UTF-8 du brouillon `.eml` | Réussi |
| Copie réelle du message dans le presse-papiers autorisé | Réussi |
| Téléchargement du CV et signature de fichier PDF valide | Réussi |
| Fenêtre de confidentialité | Réussi |
| Absence de lien vide ou `href="#"` | Réussi |
| Chargement des images locales | Réussi |
| Absence d’erreur JavaScript observée | Réussi |
| Absence de requête externe sur le chargement contrôlé | Réussi |

### Largeurs contrôlées

**320, 375, 390, 430, 680, 768, 1 024 et 1 440 px.**

Pour chaque largeur, les tests vérifient l’absence de débordement horizontal de l’accueil et d’une fiche projet. Les captures ont aussi permis l’inspection visuelle du Hero, des projets, du profil, des compétences, du laboratoire, du contact, du menu mobile et du thème clair.

Le contrôle a notamment détecté puis permis de corriger un débordement du titre de parcours à 320 px. Le formulaire mobile utilise des champs de 16 px pour éviter le zoom automatique habituel sur les petits contrôles dans Safari iOS.

La copie du message utilise le presse-papiers si disponible. Un repli de sélection manuelle est implémenté pour les environnements où cette API est refusée. Le téléchargement `.eml` a été testé ; l’ouverture d’une application mail externe dépend du système et n’a pas été prétendue vérifiée.

## 3. Accessibilité automatisée

**axe-core / Playwright**, règles portant les tags WCAG 2 A, WCAG 2 AA, WCAG 2.1 A et WCAG 2.1 AA.

Aucune violation remontée dans les états contrôlés :

- accueil sombre ;
- accueil clair ;
- quatre fiches projet ;
- affichage mobile avec certifications développées ;
- menu mobile ouvert ;
- dialogue de contact préparé.

Les contrastes insuffisants détectés pendant le développement ont été corrigés, de même que les attributs ARIA de certains indicateurs.

Éléments implémentés : lien d’évitement, hiérarchie de titres, libellés de formulaire, focus visibles, retour de focus des dialogues natifs, déplacement vers les titres lors de la navigation, menu clavier, onglets clavier, attributs d’état, textes alternatifs, contenu en anglais identifié et respect de `prefers-reduced-motion`.

**Limites :** pas de qualification WCAG officielle, pas de revue avec plusieurs lecteurs d’écran matériels, pas de validation physique sur tous les appareils ni de test de perception avec utilisateurs. Un audit automatisé ne prouve pas une conformité exhaustive.

## 4. Lighthouse mobile — mesure locale réelle

Rapport : `qa/lighthouse-mobile.json`.

- Version Lighthouse : **12.8.2**.
- Horodatage du rapport : **2026-12-06T12:30:12.784Z**.
- Cible : build de production servi localement, sans données utilisateur.
- Mode : simulation mobile par défaut de Lighthouse, Chromium de test.
- Aucun avertissement d’exécution signalé.

| Catégorie | Score mesuré |
| --- | ---: |
| Performance | **99 / 100** |
| Accessibilité | **100 / 100** |
| Bonnes pratiques | **100 / 100** |
| SEO | **100 / 100** |

Mesures de cette exécution :

- First Contentful Paint : **1,6 s**.
- Largest Contentful Paint : **2,1 s**.
- Total Blocking Time : **40 ms**.
- Cumulative Layout Shift : **0**.
- Speed Index : **1,6 s**.

Ces résultats varient selon l’appareil, le réseau, l’hébergement, la compression et le contenu ajouté. **Le score SEO ne signifie pas que le site est déjà indexé ou que son référencement est garanti.** Le domaine et la balise canonique devront être configurés pour la publication.

## 5. Ressources et CV

- Polices Manrope et IBM Plex Mono locales au format WOFF2 ; licences incluses.
- Quatre illustrations projet et une illustration Hero en SVG local.
- Dimensions d’images déclarées, décodage asynchrone et chargement différé des images hors Hero.
- CV factuel : **une page A4**, contrôlée par extraction et rendu PDF.
- Fichiers JSON d’audit et captures disponibles dans `qa/`.

## 6. Points intentionnellement non inventés

À compléter dans `src/data/site.json` avant publication :

1. Adresse e-mail réelle et profils GitHub / LinkedIn.
2. Portrait personnel, si souhaité.
3. Dépôts et démonstrations projet réellement disponibles.
4. Périodes exactes et missions détaillées chez Universal Metal.
5. Certifications obtenues, formations terminées et préparations réellement engagées.
6. Comptes rendus / write-ups publiés.
7. URL publique du portfolio.

Sans e-mail, le formulaire prépare un brouillon sans destinataire et l’explique. Sans domaine, le sitemap ne contient pas d’URL fictive et n’est pas prêt à être soumis à Google.

## 7. Déploiement

Les instructions Vercel, Netlify, Cloudflare Pages et hébergement statique sont fournies dans `README.md`. Aucun déploiement distant n’a été effectué ni annoncé : aucun compte ou domaine n’a été fourni.

Après configuration et publication, refaire les tests sur le domaine réel, vérifier les profils et dépôts externes, l’ouverture de la messagerie, l’aperçu Open Graph ainsi que le sitemap généré. Les services externes non configurés ne peuvent pas être validés à ce stade.
