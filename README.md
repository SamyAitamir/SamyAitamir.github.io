# Portfolio — Samy Ait Amir

Portfolio personnel statique : HTML, CSS et JavaScript vanilla, sans framework ni étape de build.
Déployable tel quel sur GitHub Pages.

## Structure

```
.
├── index.html                    # page unique (hero, projets, à propos, contact)
├── css/style.css                 # design system en variables CSS, mobile-first
├── js/main.js                    # rendu dynamique des projets, filtres, navigation
├── data/projects.json            # ← seul fichier à éditer pour gérer les projets
├── images/                       # photo de profil + aperçus de projets
├── assets/Ait_Amir_Samy_CV.pdf   # CV téléchargeable
└── .nojekyll                     # désactive Jekyll sur GitHub Pages
```

## Ajouter un projet

Ouvrir `data/projects.json` et ajouter un objet au tableau :

```json
{
  "titre": "Titre du projet",
  "description": "Deux ou trois phrases sur la problématique, la méthode et le résultat.",
  "technologies": ["Python", "scikit-learn"],
  "image": "images/mon-projet.png",
  "lien_github": "https://github.com/SamyAitamir/mon-projet",
  "lien_demo": ""
}
```

- `technologies` alimente automatiquement les badges **et** les boutons de filtre (affichés à partir de 5 projets).
- `image` : laisser `""` pour une carte sans visuel (format conseillé : 16/9, 800×450).
- `lien_github` / `lien_demo` : laisser `""` pour masquer le lien.
- `mis_en_avant` (facultatif) : `true` affiche le projet en tête, en pleine largeur.
  À réserver aux projets les plus représentatifs.
- `etiquette` (facultatif) : petite étiquette au-dessus du titre, par exemple « Projet de stage »
  ou « Projet phare ». Sans ce champ, aucune étiquette n'est affichée.

Aucune modification du HTML ou du CSS n'est nécessaire.

## Développement local

`fetch()` est bloqué sur le protocole `file://`. Lancer un serveur local :

```bash
python -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

## Déploiement

Dépôt `SamyAitamir.github.io`, branche `main`, dossier racine.
Settings → Pages → Deploy from a branch → `main` / `/ (root)`.

## Mise à jour du CV

Remplacer `assets/Ait_Amir_Samy_CV.pdf` par la nouvelle version **en gardant exactement le
même nom de fichier** — sinon, corriger les deux liens dans `index.html` (bouton du hero et
carte « Curriculum vitae »), sous peine de deux liens morts.

## Couleur d'accent

Une seule variable à changer dans `css/style.css` : `--accent` (et `--accent-dark`,
`--accent-soft`, `--accent-border` pour les nuances associées).
