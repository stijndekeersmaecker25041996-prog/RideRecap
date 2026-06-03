# 🚴 RIDE RECAP — Epic Strava Story Generator
**by SDK Digital Works**

> Maak van jouw Strava rit een epic Instagram Story in seconden.

---

## 🚀 Deploy op Netlify

### Stap 1: GitHub repo aanmaken
1. Ga naar [github.com](https://github.com) → New repository
2. Naam: `riderecap`
3. Public, geen README
4. Upload alle bestanden uit deze map

### Stap 2: Netlify koppelen
1. Ga naar [netlify.com](https://netlify.com)
2. "Add new site" → "Import from Git" → kies GitHub → kies `riderecap`
3. Build settings: alles leeg laten (geen build command nodig)
4. Klik "Deploy site"

### Stap 3: API key toevoegen
1. In Netlify → jouw site → **Site configuration → Environment variables**
2. Voeg toe:
   - Key: `ANTHROPIC_API_KEY`
   - Value: jouw API key van console.anthropic.com
3. Klik "Save" → "Trigger deploy"

### Stap 4: Eigen domein (optioneel)
1. Netlify → Domain management → Add custom domain
2. Koop `riderecap.be` via Combell (~€10/jaar)
3. Volg de DNS instructies van Netlify

---

## 🛠 Lokaal testen

```bash
npm install
npm run dev
```

Dan open je [localhost:8888](http://localhost:8888)

---

## 📁 Projectstructuur

```
riderecap/
├── public/
│   └── index.html          # Frontend app
├── netlify/
│   └── functions/
│       └── generate.mjs    # Claude API backend
├── netlify.toml            # Netlify configuratie
├── package.json
└── README.md
```

---

## 💡 Features

- 📸 Upload eigen ritfoto als achtergrond
- 🗺️ Strava kaart → automatisch oranje GPS lijn extraheren
- 📊 Stats screenshot → Claude AI leest cijfers automatisch uit
- ✨ Stijl prompt → beschrijf de vibe, Claude past het design aan
- ⬇️ Download als PNG, klaar om te posten

---

*SDK Digital Works · Design That Works*
