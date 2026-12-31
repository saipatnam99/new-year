# A Magical Beginning — Happy New Year 2027

A cinematic, nine-scene New Year greeting built with Next.js App Router, React, TypeScript, Tailwind CSS, GSAP, Framer Motion, Canvas, Canvas Confetti, and Lucide icons. The greeting uses a universal highlighted “DEAR” salutation above 2027 and does not request, display, or store recipient or sender names. There is no backend, database, paid API, or external audio dependency.

## Run and build

```bash
npm install
npm run dev
npm run lint
npx tsc --noEmit
npm run build
npm start
```

Open `http://localhost:3000`. The cinematic sequence includes an opening, welcome, 2026 reflection, five-second countdown, fireworks reveal, greeting letter, five interactive wishes, a private wish, and a final share screen. The real-time countdown uses midnight in Asia/Kolkata and remains celebratory after New Year.

## Greeting options

The greeting can be shared with relationship, message, theme, and music options in the URL:

```text
/?type=friend
/?type=family&theme=midnight-blue
/?type=colleague&music=1
/?type=special&message=May%20your%20year%20be%20wonderful
```

`type` supports `friend`, `family`, `colleague`, `professional`, `special`, and `general`. `theme` accepts `royal-gold`, `midnight-blue`, or `purple-galaxy`; `music=1` enables music after the first user interaction. The top controls let visitors switch among the three themes and choose Flute & Piano, Gentle Piano, or Starlight Bells. Legacy `name` and `sender` parameters are ignored. Optional custom message text is included in the URL and visible to anyone who receives or forwards it; do not include confidential details.

## Audio, privacy, and accessibility

Original flute-and-piano, gentle piano, and starlight-bell arrangements are synthesized locally in the browser, so missing audio files or network access cannot break the greeting. Music starts only after a user gesture. Music, track, and volume preferences may be stored locally; names and wishes are never stored. A private wish remains in memory only and disappears when the page is refreshed. Reduced-motion preferences disable fireworks and confetti, and users can skip the cinematic sequence.

## Sharing and download

The final scene supports the native share sheet where available, copying the greeting link or message, and downloading a 1080 × 1350 PNG card. Private wishes are never sent to the server. Social previews use the generic `/opengraph-image` asset; links containing a custom `message` are marked `noindex`.

## Deploy to Vercel

1. Push the project to a GitHub repository:

   ```bash
   git init
   git add .
   git commit -m "Build the 2027 New Year greeting"
   git branch -M main
   git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
   git push -u origin main
   ```

2. Import the repository in Vercel and deploy with the default Next.js settings. No environment variables are required.
