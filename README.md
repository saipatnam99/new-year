# A little midnight magic

A personalized, single-page New Year 2027 greeting from Sai Patnam. It runs entirely in the browser: recipient names are stored locally, share links use the `?to=` query parameter, and no backend or paid APIs are needed.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. To preview a recipient-specific greeting, use a URL such as `http://localhost:3000/?to=Alex`.

When sharing, enter the recipient's name before opening the wish, then choose **Send on WhatsApp**. The personal link carries their name so it appears when they open the greeting. WhatsApp does not make chat contact names available to websites, so the name must be entered by the sender.

## Deploy

Import this project into Vercel and deploy with the default Next.js settings. No environment variables are required.
