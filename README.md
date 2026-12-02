# CyberSentry AI

A student startup MVP for cybersecurity awareness. It reviews submitted message, email, and URL text for common phishing and social-engineering indicators.

## Run locally

1. Install Node.js 18 or newer.
2. Open a terminal in this folder.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.

## Build

Run `npm run build` to create the production build in `dist/`.

## Included features

- Message, email, and URL text review
- Heuristic risk score and visible indicators
- Practical safety recommendations
- Local investigation history with search and delete
- Text report export
- Learn section with cybersecurity awareness tips

## Important limitations

This ZIP is a portable, standalone demo version of the CyberSentry AI MVP. It uses local browser-side heuristics and localStorage. It does **not** include the hosted AppDeploy AI backend, cloud database, or server-side AI generation. It does not open submitted URLs, scan files, query live threat-intelligence feeds, or prove that a link is safe or malicious. Treat results as preliminary awareness indicators only.

The live hosted app remains at: https://cybersentry-ai-o09fnv.v2.appdeploy.ai/
