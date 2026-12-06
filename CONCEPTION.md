# Conception — ZONGO Noufou

## 1. Analyse du profil

### Positionnement

**Software Engineer | Backend Developer | Network & Cybersecurity Enthusiast**

La force du profil est sa transversalité : développement logiciel, API, données et infrastructures. La cybersécurité s’inscrit dans une trajectoire de progression, pas dans une revendication d’expertise senior.

Le récit est donc construit dans cet ordre : **construire des solutions → comprendre les systèmes → apprendre à les défendre**.

### Publics et attentes

- **Recruteurs et entreprises** : comprendre rapidement le positionnement, voir le travail, télécharger un CV et prendre contact.
- **Équipes techniques** : identifier une stack, une approche d’architecture et les contributions réelles.
- **Universités et programmes de bourses** : percevoir la cohérence du parcours, la curiosité et un objectif professionnel réfléchi.

### Garde-fous éditoriaux

Aucune date, certification, responsabilité, disponibilité, métrique métier, utilisation en production ou fonctionnalité non fournie n’est présentée comme acquise. Les états de REPROTECT et de SafeMama.AI sont explicitement différenciés du développement d’une application déployée.

## 2. Direction artistique retenue

### Concept : « Engineered with purpose »

Une identité éditoriale précise, avec une illustration d’architecture en couches comme signature. Le cube central et les plans de circuit représentent logiciel, infrastructure et sécurité. Il s’agit d’une métaphore graphique, pas d’une preuve d’infrastructure en production.

Une seule direction est développée. Le thème clair est un mode de lecture du même système de design, pas une proposition concurrente.

### Palette

- Fond sombre : `#0B0F17`, très proche du `#0B0F19` recommandé.
- Surface : `#101721` ; fond secondaire : `#0E141E`.
- Texte : `#EDF1F6`.
- Accent bleu glacier : `#89C6EE`, volontairement moins saturé qu’un cyan néon.
- Accent sauge : `#96BFAE`, réservé aux apprentissages et au laboratoire.
- Bordures fines et ombres discrètes, sans halos omniprésents.

### Typographie

- **Manrope** variable : expression éditoriale, titres à graisse mesurée, textes lisibles.
- **IBM Plex Mono** : repères, catégories et annotations techniques.
- Polices WOFF2 hébergées localement, avec licences incluses et repli système.

### Composition

Grille large, marges généreuses, titres à fort contraste d’échelle. Le Hero privilégie le message et l’illustration plutôt qu’un portrait artificiel. Le portrait trouve sa place dans « À propos », avec un monogramme explicitement remplaçable.

Les projets utilisent des illustrations SVG originales, visuellement distinctes mais cohérentes avec le portfolio : bleu pour le recrutement, lavande pour la conception en santé, sable sombre pour REPROTECT, sauge pour le laboratoire.

## 3. Architecture et sitemap

```text
Accueil /
├── Hero #accueil
│   ├── View My Projects → #projets
│   ├── Download CV → PDF réel
│   └── Contact Me → #contact
├── Projets sélectionnés #projets
│   ├── Filtres : Tous / Backend & IA / Cybersécurité / Product design
│   ├── /#/projets/fatcon
│   ├── /#/projets/safemama
│   ├── /#/projets/reprotect
│   └── /#/projets/cyberlab
├── À propos #apropos
├── Expertise technique #expertise
├── Parcours #parcours
│   └── Certifications & formation continue #certifications
├── Cybersecurity Lab #cyberlab
│   ├── Topologie
│   ├── Analyse réseau
│   ├── Détection
│   └── Notes et write-ups à publier
├── Contact #contact
│   └── Dialogue de préparation d’e-mail
└── Pied de page
    ├── Heure réelle à Ouagadougou
    ├── Retour en haut
    └── Confidentialité
```

Les vues projet sont de véritables fiches détaillées, à URL partageable, avec navigation de retour et projet suivant. Les fragments permettent un hébergement purement statique sans configuration serveur.

## 4. Wireframe textuel

### Desktop

```text
[ NZ · ZONGO Noufou ]      Projets  À propos  Expertise  Cyber Lab     [thème] [Discutons ↗]
─────────────────────────────────────────────────────────────────────────────────────
ZONGO NOUFOU — SOFTWARE ENGINEER              // ENGINEERED WITH PURPOSE

Building Secure                              Illustration isométrique sur mesure
Systems. Engineering                         logiciel / infrastructure / sécurité
Digital Solutions.                           + carnet de code Python

Software Engineer passionate about ...
[ View My Projects → ] [ ↓ Download CV ] Contact Me ↗
Localisation · GitHub · LinkedIn
↓ SCROLL TO EXPLORE
─────────────────────────────────────────────────────────────────────────────────────
DE L’IDÉE À L’IMPLÉMENTATION      Python  FastAPI  React  PostgreSQL  Docker  Linux
─────────────────────────────────────────────────────────────────────────────────────
01 / PROJETS
Du code aux solutions concrètes.             Intention et repère de projets
[Filtres]
[ illustration FATO      ] [ illustration SafeMama ]
[ titre, résumé, stack   ] [ titre, résumé, stack    ]
[ illustration REPROTECT ] [ illustration Cyber Lab ]
[ titre, résumé, stack   ] [ titre, résumé, stack    ]

[portrait / monogramme]   02 / À PROPOS
                         Parcours, socle Backend, progression cybersécurité

03 / EXPERTISE             [3 × 2 cartes catégorisées, sans jauges]
04 / PARCOURS              [repères de formation et d’expérience]
                           [certifications dépliables : 3 états distincts]
05 / CYBER LAB             [texte + outils] [terminal à 3 onglets interactifs]
06 / CONTACT              [invitation + coordonnées] [formulaire validé]
─────────────────────────────────────────────────────────────────────────────────────
Marque · intention · retour en haut · heure locale · confidentialité
```

### Mobile

Navigation compacte avec thème et menu plein écran. Hero d’abord textuel, illustration ensuite ; deux actions principales sur une ligne. Projets sur une colonne, filtres lisibles sur deux colonnes. Les compétences passent à une colonne sur les très petites largeurs. Le portrait, le laboratoire puis le formulaire s’empilent sans défilement horizontal. Aucun contenu n’exige un survol.

### Fiche projet

Retour → catégorie → titre / résumé / état → illustration légendée → rôle / état / technologies → contexte → approche et flux conceptuel si connu → contributions → bilan transparent → liens réellement disponibles / prise de contact préremplie → projet suivant.

## 5. Validation des choix avant réalisation

La direction, le parcours de lecture et le traitement des informations manquantes ont été présentés dans le message de cadrage avant l’écriture du code. Pour livrer une version complète dans la même session, cette direction unique a été appliquée sans interrompre le travail. **Aucune validation explicite de l’utilisateur n’est prétendue.**

Les choix non fournis restent réversibles : thème, portrait, coordonnées, périodes, liens, certifications et projets. Les informations manquantes sont centralisées dans `src/data/site.json`.

## 6. Organisation des composants et réalisation

- `App` : composition et navigation statique à fragments.
- `Header` / `Footer` : repères constants et accès aux sections.
- `Hero` : identité, promesse, illustration et actions réelles.
- `Projects` / `ProjectDetail` : liste filtrable et fiche pilotée par les mêmes données.
- `About` / `Skills` / `Journey` : profil, catégories, formation et expériences.
- `CyberLab` : onglets sémantiques pilotables au clavier ; schémas pédagogiques, sans résultats simulés présentés comme réels.
- `Contact` : validation, préparation locale, copie et téléchargement d’un brouillon.
- `ui` : identité, labels, profils externes et dialogue natif réutilisables.
- `useReveal` : apparitions sobres à l’intersection, respect du mouvement réduit.

Les animations sont une amélioration progressive, et non une condition pour lire le contenu. Le bouton de thème persiste seulement une préférence locale. Les URL externes sont validées avant d’être rendues.

## 7. Vérification et déploiement

La compilation, les interactions, les vues mobiles et les contrôles automatisés font l’objet de `RAPPORT_TESTS.md`. L’installation, la personnalisation et les procédures de déploiement statique sont documentées dans `README.md`.

Le résultat est livré complet et exécutable, sans inventer le domaine, l’adresse e-mail, les liens de profils ni un service d’envoi inexistant.
