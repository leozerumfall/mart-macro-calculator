# Smart Macro Calculator

bau mir einen Macro calculator mit gewicht grösse alter von 0-100 und bewegung

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/7e071ce5-7fca-568e-bbd0-dc175b9b07a3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## APK + Website

Bei jedem Push auf `main` baut GitHub Actions (`.github/workflows/build.yml`) die Android-APK
(Capacitor) und veröffentlicht die Website auf GitHub Pages (Showcase unter `/`, App unter `/app/`).
Lokal: `STATIC=1 npx vite build` erzeugt die statische Browser-Version.

Die APK und die Website nutzen die fertige App aus `www/index.html` (Scanner, Tagesbilanz, Wasser,
Schritte, Empfehlungen). Der React-Code in `src/` ist noch der ältere Stand ohne diese Funktionen.
