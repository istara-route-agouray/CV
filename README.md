# Générateur de CV – ISTA Route Agouray, Meknès

Application web qui crée un CV professionnel (banque nationale des CV de l'OFPPT, stage ou emploi) à partir d'un formulaire, pour les stagiaires et lauréats.

- `index.html` : l'application complète, en un seul fichier. Elle fonctionne aussi hors ligne.
- `src/` : les sources. `propositions.js` contient les propositions des menus déroulants.

Les réponses restent sur l'appareil de l'utilisateur : rien n'est envoyé sur Internet.

## Reconstruire `index.html`

```
npm install jspdf @fontsource-variable/source-sans-3 @fontsource/barlow
pip install openpyxl fonttools brotli
python3 src/build.py Filieres_OFPPT_ISTARA.xlsx . index.html
```

Composants tiers : jsPDF (licence MIT), polices Source Sans 3 et Barlow (licence OFL).

© 2026 ELKHALIDI – ISTA ROUTE AGOURAY
