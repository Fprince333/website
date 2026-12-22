# Will Smith — personal site

Personal portfolio for [www.lwilsonsmith.com](https://www.lwilsonsmith.com/), built with Next.js and deployed as a static export on [Netlify](https://www.netlify.com/).

[![Netlify Status](https://api.netlify.com/api/v1/badges/7e8cd3b9-c8a9-4dac-9922-dc7b0545de81/deploy-status)](https://app.netlify.com/sites/will-smith-web-developer/deploys)

## Getting started

```bash
corepack enable
yarn
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

Netlify runs `corepack enable && yarn build` and publishes the `out` directory.

```bash
yarn build
```

The production build is a static export (`output: 'export'`) with unoptimized images. Netlify also deploys `netlify/functions` next to that export.

## Ask Will’s Agent

The homepage console posts to `/.netlify/functions/ask-agent`.

If one of these environment variables is set in Netlify, the function calls that provider:

- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`
- `XAI_API_KEY`

If none is set, or the function is unreachable during local static preview, the console uses the same verified knowledge locally and shows `Preview mode · Add API key in Netlify for live LLM`.

The function rate-limits by IP and rejects questions longer than 500 characters.
