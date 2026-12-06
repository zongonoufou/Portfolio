# ZONGO Noufou — Portfolio professionnel

Un portfolio React / TypeScript à l’identité éditoriale sombre, consacré à l’ingénierie Backend, aux infrastructures et à une progression honnête en cybersécurité défensive.

## Démarrer

Prérequis : **Node.js 20.19+** et npm.

```bash
npm install
npm run dev
```

Ouvrir l’adresse affichée par Vite. L’entrée du projet est bien `index.html`, à la racine.

### Construire et vérifier la production

```bash
npm run build
npm run preview
```

Le dossier `dist/` contient le site statique prêt à déployer. Aucun serveur applicatif, compte externe, secret, base de données ou clé API n’est nécessaire. Le serveur Vite est uniquement un outil local de développement / prévisualisation.

## ✏️ Remplir le portfolio soi-même : l’espace d’administration

Tout le contenu se modifie depuis une interface, sans toucher au code.

```bash
npm install        # une seule fois
npm run dev
```

Ouvrez ensuite **http://localhost:5173/admin.html** (l’adresse est aussi affichée dans le terminal).

| Onglet | Ce que vous y faites |
| --- | --- |
| **Profil & contact** | E-mail, GitHub, LinkedIn, envoi direct du formulaire (Formspree / Web3Forms), **photo**, **CV PDF**, adresse du site. Une check-list indique ce qu’il reste à compléter. |
| **Parcours** | Périodes de formation et d’expérience, missions chez Universal Metal. |
| **Certifications** | Trois listes séparées : obtenues, formations terminées, en préparation (avec lien de vérification). |
| **Projets** | Ajouter, modifier, dupliquer, réordonner ou supprimer un projet : textes de l’étude de cas, technologies, image (glisser-déposer), liens GitHub et démo. Le premier projet est mis en avant. |
| **Appels à participation** | Publier un projet ouvert aux contributeurs : profils recherchés, compétences, engagement, lieu, date limite, statut **Brouillon / Ouvert / Clôturé**. |
| **Write-ups CTF** | Liens vers vos comptes rendus publiés. |

- **Enregistrer** (ou `Ctrl + S`) écrit dans `src/data/site.json` et `src/data/projects.json`. Le site ouvert dans un autre onglet se met à jour instantanément.
- Les erreurs (e-mail mal formé, lien sans `https://`, titre vide) sont signalées **avant** l’écriture.
- Les images envoyées sont copiées dans `public/images/uploads/`, le CV remplace `public/cv/CV_Noufou_Zongo.pdf`. PNG, JPG, WebP et PDF uniquement, 8 Mo maximum, type de fichier vérifié.
- Une sauvegarde automatique des 20 dernières versions est conservée dans `.admin-backups/` (non publiée).
- Une fois satisfait : `npm run build`, puis publiez le dossier `dist/` (voir « Déploiement »).

**Sécurité.** L’administration n’existe **que** sur votre ordinateur, pendant `npm run dev`. Le site publié ne contient ni la page `admin.html` ni l’API (vérifié par un test automatisé). Chaque démarrage génère une clé aléatoire : elle est remise automatiquement à votre navigateur local ; depuis un autre appareil du réseau, il faut saisir la clé affichée dans le terminal. Les requêtes venant d’un autre site sont refusées.

## Appels à participation : fonctionnement

- Seuls les appels **Ouverts** et **Clôturés** sont visibles ; les **Brouillons** restent privés.
- Passé sa date limite, un appel s’affiche automatiquement comme clôturé, sans bouton de candidature.
- Le bouton **« Je souhaite participer »** pré-remplit le formulaire de contact avec le projet et le profil choisi par le visiteur (s’il y a plusieurs profils, il sélectionne le sien). L’envoi suit le mode du formulaire (direct ou brouillon).
- Sans appel ouvert, la section affiche honnêtement « Aucun appel ouvert pour le moment » et conserve l’encart **« Vous portez un projet ? »**, qui permet à une organisation de vous proposer un projet.

## Personnalisation : commencer par un seul fichier

**Le plus simple est d’utiliser l’espace d’administration ci-dessus.** Pour une modification manuelle, `src/data/site.json` centralise toutes les informations et `src/data/projects.json` les projets. Les valeurs `null` sont intentionnelles : aucun e-mail, profil, dépôt, certificat, date ou domaine n’a été inventé.

| Clé | À renseigner |
| --- | --- |
| `email` | Votre adresse professionnelle réelle |
| `github`, `linkedin` | Les URL complètes de vos profils |
| `contactForm` | `formspreeId` ou `web3formsKey` pour l’envoi direct du formulaire (voir « Contact ») |
| `portrait` | Un chemin local, par exemple `/images/portrait.webp` |
| `portraitAlt` | Une description courte et juste de votre photo |
| `cvUrl` | Le chemin du CV à télécharger |
| `siteUrl` | L’URL HTTPS du site publié, sans barre finale |
| `projectLinks.<id>.github` | Le dépôt public réel du projet |
| `projectLinks.<id>.demo` | Une démonstration effectivement disponible |
| `experienceDates` | Les périodes exactes des expériences et de la formation |
| `universalMetalResponsibilities` | Une liste de missions réellement exercées |
| `certifications.obtained` | Les certifications effectivement obtenues |
| `certifications.completedCourses` | Les formations réellement terminées |
| `certifications.inPreparation` | Les certifications en préparation, distinctes des acquis |
| `ctfWriteups` | Les analyses ou write-ups effectivement publiés |

Après une modification, relancer `npm run build` avant publication.

### Photo

Ajouter votre photo dans `public/images/`, idéalement en WebP, environ 600 × 680 px et moins de 150 Ko. Renseigner ensuite `portrait`. Sans photo, un monogramme NZ et un emplacement explicitement personnalisable s’affichent : aucune photo d’une autre personne n’est utilisée.

### CV

Le bouton **Download CV** télécharge réellement `public/cv/CV_Noufou_Zongo.pdf`. Ce CV de présentation d’une page a été composé à partir des seuls éléments communiqués. Il ne contient ni dates supposées, ni certifications, ni résultats chiffrés inventés.

Vous pouvez le remplacer par votre CV définitif en conservant le même nom de fichier. Le générateur optionnel est fourni :

```bash
python -m pip install reportlab
python scripts/generate_cv.py
npm run build
```

Le générateur utilise DejaVu sous Linux, avec un repli sur les polices Vera incluses dans ReportLab sur les autres systèmes. Relire le PDF après toute modification du contenu, particulièrement si les coordonnées ou les expériences deviennent plus longues.

### Ajouter une certification ou une formation

Chaque entrée suit ce format ; seuls `name` et l’exactitude des informations sont obligatoires :

```json
{
  "name": "Intitulé réel du titre ou de la formation",
  "issuer": "Organisme émetteur",
  "date": "Date réelle",
  "url": "URL HTTPS de vérification, si disponible"
}
```

Ne pas déplacer une certification en préparation dans `obtained` avant son obtention. Les listes vides affichent un état transparent, pas de faux certificat.

### Ajouter un write-up

```json
{
  "title": "Titre de votre analyse",
  "description": "Périmètre et contexte du laboratoire autorisé",
  "url": "URL HTTPS du compte rendu publié"
}
```

## Projets et architecture de contenu

Les contenus des projets sont séparés de la présentation dans **`src/data/projects.json`** (types dans `src/data/projects.ts`), modifiables depuis l’administration. Les numéros 01, 02… sont calculés selon l’ordre.

Chaque fiche comprend : contexte, approche, rôle, périmètre des contributions, architecture conceptuelle, état et bilan. Ajouter un objet au tableau `projects`, son illustration locale dans `public/images/`, puis ses liens dans `site.json`. Le compteur de projets et le projet suivant s’adaptent automatiquement. Choisir une catégorie `backend`, `design` ou `security` pour les filtres.

Les fiches utilisent des routes à fragment, compatibles avec tout hébergement statique :

- `/#/projets/fatcon`
- `/#/projets/safemama`
- `/#/projets/reprotect`
- `/#/projets/cyberlab`

Il ne faut aucune règle de réécriture serveur pour ces routes.

### Ligne éditoriale respectée

- **FATCON / FATO Emploi** : API, CV PDF, embeddings et recherche sémantique, selon le périmètre fourni. Aucun taux de matching, chiffre d’utilisation ou déploiement prétendument en production.
- **SafeMama.AI** : analyse et conception ; aucun dispositif clinique, modèle IA opérationnel ou service en production revendiqué.
- **REPROTECT** : enregistrement dans un challenge Hack2skill uniquement. Ni fonction livrée, ni récompense, ni architecture supposée.
- **Cyber Lab** : démarche d’apprentissage en environnement isolé, sans fausses alertes, statistiques d’incident ou write-ups prétendument terminés.
- Les visuels des projets sont des **illustrations conceptuelles**, et non des captures revendiquées d’applications en production. Cette distinction figure sur les fiches détaillées.
- Les dates non fournies ne sont pas affichées. Les expériences sont présentées comme des repères de parcours, pas comme une chronologie datée inventée.
- Les profils sociaux non configurés restent du texte non cliquable. Aucun `href="#"`, bouton inactif déguisé ou faux lien GitHub n’est publié.

## Contact : deux modes, tous deux réellement fonctionnels

### Mode 1 — Envoi direct depuis le site (recommandé)

Le formulaire envoie réellement le message lorsqu’un service de formulaires gratuit est configuré dans `site.json`. Aucun serveur à maintenir.

**Formspree** (le plus simple) :

1. Créer un compte sur formspree.io, puis un formulaire « New Form ».
2. Copier l’identifiant de l’URL fournie : `https://formspree.io/f/`**`xabcdwxyz`**.
3. Le renseigner : `"contactForm": { "formspreeId": "xabcdwxyz", "web3formsKey": null }`.

**Ou Web3Forms** : demander une clé d’accès gratuite sur web3forms.com avec votre e-mail, puis la renseigner dans `web3formsKey`.

4. `npm run build` puis redéployer. Le bouton devient **« Envoyer le message »**.

Comportement : état « Envoi en cours », confirmation **uniquement si le service répond avec succès**, réinitialisation du formulaire, message d’erreur honnête sinon, avec un repli vers le brouillon. Un champ invisible (« honeypot ») filtre les robots simples. La fenêtre de confidentialité s’adapte automatiquement au mode actif.

### Mode 2 — Brouillon (actif tant qu’aucun service n’est configuré)

1. Validation native des champs obligatoires, de l’adresse e-mail et de la longueur du message.
2. Préparation d’un message dans une fenêtre accessible au clavier.
3. Copie dans le presse-papiers, avec sélection manuelle de secours si l’API est indisponible.
4. Téléchargement réel d’un brouillon **`.eml`**.
5. Lorsque `email` est configuré, une action **« Ouvrir ma messagerie »** utilise un lien `mailto:` prérempli.

**Aucun faux « message envoyé » n’apparaît dans ce mode.** Seule la préférence clair / sombre est conservée dans `localStorage`. Les polices et les illustrations sont locales.

## Check-list de mise en ligne (10 minutes)

Dans `src/data/site.json` :

- [ ] `email` : adresse professionnelle réelle
- [ ] `github` et `linkedin` : URL complètes de vos profils (`https://…`)
- [ ] `contactForm.formspreeId` **ou** `contactForm.web3formsKey` : pour l’envoi direct
- [ ] `portrait` : déposer `public/images/portrait.webp` puis indiquer `/images/portrait.webp`
- [ ] `projectLinks` : dépôts GitHub publics et démonstrations existantes
- [ ] `certifications` : titres obtenus / formations terminées / préparations en cours (format ci-dessus)
- [ ] `experienceDates` et `universalMetalResponsibilities` : périodes et missions réelles
- [ ] `siteUrl` : URL finale, une fois le domaine connu (active canonical, Open Graph absolu et sitemap)

Puis : remplacer `public/cv/CV_Noufou_Zongo.pdf` si besoin, `npm run build`, déployer, et soumettre `https://votre-domaine/sitemap.xml` dans Google Search Console.

## Structure du code

```text
index.html                    Entrée Vite, métadonnées de base
src/
  App.tsx                     Composition, navigation et routes projet
  main.tsx                    Montage React
  styles.css                  Design tokens, responsive, thèmes, mouvements réduits
  components/
    Header.tsx                Navigation fixe, thème et menu mobile
    Hero.tsx                  Positionnement et actions principales
    Projects.tsx              Filtres et cartes projet
    ProjectDetail.tsx         Fiche projet réutilisable
    About.tsx                 Profil et emplacement photo
    Skills.tsx                Six domaines, sans pourcentages de maîtrise
    Journey.tsx               Formation, expériences et certifications
    CyberLab.tsx              Topologie, réseau et détection interactifs
    Contact.tsx               Validation, aperçu, copie et brouillon .eml
    Footer.tsx                Heure locale et confidentialité
    ui.tsx                    Marque, labels, liens et dialogue natif
  data/
    site.json                 Configuration centrale à compléter
    config.ts                 Types et validation des URL
    projects.ts               Données des projets
  hooks/useReveal.ts          Apparitions progressives au défilement
public/
  images/                     Illustrations SVG, favicon et aperçu social PNG
  fonts/                      Manrope, IBM Plex Mono et licences SIL OFL
  cv/CV_Noufou_Zongo.pdf       CV téléchargeable
  robots.txt
  sitemap.xml
scripts/
  seo.mjs                     SEO de production, JSON-LD, robots et sitemap
  generate_cv.py              Générateur facultatif du CV
tests/                       Tests Playwright et axe-core
```

**Choix techniques :** React, TypeScript strict, Vite et Lucide. CSS natif à tokens plutôt qu’un framework de classes pour garder une direction visuelle sur mesure et une dépendance de moins. `IntersectionObserver` et transitions CSS plutôt qu’une bibliothèque d’animation, pour des mouvements sobres et un chargement plus léger.

## SEO et indexation

Le site fournit : titre, description, langue, Open Graph, Twitter Card, favicon, HTML sémantique, image sociale locale et données structurées `Person` générées au build.

**Avant publication, renseigner impérativement `siteUrl`.** Le build :

- crée la balise canonique et `og:url` ;
- transforme le chemin de l’image Open Graph en URL absolue ;
- complète `robots.txt` ;
- génère le sitemap avec l’URL réelle de l’accueil.

Sans domaine, le sitemap est volontairement vide plutôt que rempli d’un faux domaine. Il ne doit pas être soumis à Google Search Console dans cet état. Les fragments de projets ne sont pas ajoutés au sitemap : ils ne constituent pas des URL indépendantes pour les moteurs. Pour une indexation indépendante de chaque projet à l’avenir, prévoir des URL de pages pré-rendues ; ce n’est pas un prérequis pour ce portfolio statique.

Après déploiement : vérifier les URL publiques, l’aperçu de partage et soumettre le sitemap réel dans Google Search Console. Les moteurs capables de rendre JavaScript peuvent consulter le contenu React. Une indexation effective ou une position dans Google ne peut pas être garantie.

## Déploiement

### Vercel

1. Placer le projet dans un dépôt Git et l’importer dans Vercel.
2. Framework : **Vite**.
3. Commande : `npm run build`.
4. Dossier de sortie : `dist`.
5. Ajouter votre domaine, renseigner ce domaine dans `siteUrl`, puis redéployer.

### Netlify ou Cloudflare Pages

Même commande `npm run build`, même dossier `dist`. Aucune fonction serveur et aucune variable secrète à ajouter. Les ancres et routes projet fonctionnent sans redirection SPA additionnelle.

### Hébergement statique classique

Envoyer **le contenu** de `dist/` à la racine Web et activer HTTPS ainsi que la compression Brotli ou gzip si l’hébergeur le permet. Les ressources utilisent des chemins depuis la racine : déployer sur un domaine / sous-domaine dédié ou à la racine d’un site GitHub Pages utilisateur. Un déploiement dans un sous-répertoire nécessite d’adapter la base Vite **et** les chemins locaux du contenu.

Le site n’a pas été publié sur un compte distant : aucun compte ou domaine de déploiement n’a été fourni.

## Tests et qualité

```bash
npx playwright install --with-deps chromium
npm run build
npm run test:e2e
```

La suite couvre les filtres, les liens détaillés, le retour aux sections, le menu et son focus, les tabs clavier, les états de certifications, les thèmes persistants, les téléchargements PDF / EML, la validation du formulaire, l’absence de liens vides et de requêtes externes, ainsi que les débordements à huit largeurs entre 320 et 1 440 px. Les contrôles axe-core incluent l’accueil dans les deux thèmes, les quatre fiches, le mobile, le menu ouvert et le dialogue de contact.

Audit Lighthouse local facultatif (téléchargement de Lighthouse via npx) :

```bash
RUN_LIGHTHOUSE=1 npx playwright test tests/performance.audit.spec.ts
```

Sous PowerShell : `$env:RUN_LIGHTHOUSE="1"` puis la commande `npx playwright test ...`.

Les résultats réels et leurs limites sont consignés dans **`RAPPORT_TESTS.md`**. Les audits automatisés ne remplacent pas une évaluation d’accessibilité manuelle complète ni des mesures sur appareils réels.

## Documents de livraison

- [`CONCEPTION.md`](./CONCEPTION.md) : analyse, direction artistique, sitemap, wireframe et composants.
- [`RAPPORT_TESTS.md`](./RAPPORT_TESTS.md) : vérifications effectuées, résultats et points à compléter.
- `qa/` : captures et sorties d’audit locales ; aucun chiffre issu de ces tests n’est présenté comme un résultat métier des projets.
