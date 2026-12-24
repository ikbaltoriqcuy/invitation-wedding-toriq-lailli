# Undangan Pernikahan Toriq & Laili

Digital wedding invitation (*Walimatul ‘Ursy*) for **Ikbal Toriq & Laili Inayah** — Senin, 11 Januari 2027, styled in a **Botanical Sage, Deep Forest Emerald & Champagne Gold** theme.

## Features

- Full-screen locked cover with animated opening curtain and drifting petals
- Personalized guest greeting via URL path (`/{nama-tamu}`) or query string (`?to={nama-tamu}`), automatically replacing `-` with spaces
- Couple profiles, QS. Ar-Rum: 21 verse card, live countdown timer, Google Maps embed & directions, and Google Calendar link
- Wedding gift card (BCA) with one-click copy and toast feedback
- Background music with toggle button and Web Audio fallback
- Floating section navigation bar and responsive mobile/desktop layout
- Ready for Vercel deployment (`vercel.json` URL rewrites + `api/wishes.js`)

## Local Development

```bash
node scripts/dev-server.js
```

Open `http://127.0.0.1:8080/` or test a personalized guest link such as `http://127.0.0.1:8080/Budi-Santoso-dan-Keluarga`.
