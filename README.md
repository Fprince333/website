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

The production build is a static export (`output: 'export'`) with unoptimized images.
