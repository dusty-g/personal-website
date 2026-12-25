# Hello!

This project is a personal website built with Next.js.

## Project Structure

The project is organized into the following directories:

- `pages/`: This directory contains all the pages for the website. Each file in this directory represents a different page on the website. Pages are automatically routed based on their file names.

- `components/`: This directory contains all the reusable components used across the website. Each component is typically a self-contained unit with its own styles and functionality.

- `public/`: This directory contains all the static assets used on the website such as images, fonts, and other files. Any file placed in this directory can be referenced using the `/public` URL path.

- `styles/`: This directory contains all the styles for the website. 

- `api/`: This directory can be used to create server-side API routes.

## TypeScript
This project is built using TypeScript, a typed superset of JavaScript that helps catch errors and provides better code completion and documentation. However, regular JavaScript can also be used in a Next.js project if preferred.

## Tools Used
During the development of this project, I utilized ChatGPT to accelerate my learning and development process. ChatGPT is a large language model trained by OpenAI that can answer natural language questions and provide explanations on a variety of topics. 


## Deployment

To deploy the project, follow these steps:

1. Ensure that all the necessary environment variables are set up for your deployment environment.
2. Run `npm run build` to build the project.
3. Run `npm start` to start the production server.


## Button Clicker Overview

pages/projects/click.tsx – Client UI
Sets up a Firestore listener on counters/global that updates local state whenever the document changes and defines an increment function that calls the API with an AppCheck token when the button is clicked

utils/firebaseClient.ts – Client-side Firebase helpers
Provides getDb for Firestore access and getAppCheckHeader, which retrieves a client AppCheck token and formats the X-Firebase-AppCheck header for API calls

utils/appInit.ts – Shared app & AppCheck initialization
Initializes the Firebase app using NEXT_PUBLIC_FIREBASE_* environment variables and sets up AppCheck with ReCaptcha V3, honoring an optional debug token

pages/api/increment.ts – Serverless counter increment endpoint
Verifies the X-Firebase-AppCheck header, rate-limits requests per IP, and increments the Firestore counter document; errors are returned for invalid tokens, rate limits, or other failures

utils/firebaseAdmin.ts – Firebase Admin bootstrap
Creates a server-side Firestore instance using default credentials, allowing increment.ts to update the counter and apply rate-limiting metadata

## BOOM / BUST

Play at `/games/boom-bust`, linked from Projects. The standalone HTML, CSS, and JavaScript live in `public/games/boom-bust/`; a Next.js rewrite supplies the clean URL. No additional dependencies, API keys, or services are required. It ships with the existing App Engine deployment.

The original development copy is in the separate games workspace (`boom-bust/`). To update the website, copy `style.css`, `model.js`, and `game.js` into this public folder. When updating `index.html`, retain the absolute `/games/boom-bust/` asset URLs, clean game link, metadata, and Back to projects link. Do not copy development tests into public.

## Blog publishing

Posts live in `blogposts/*.mdx` with title/date frontmatter and an optional author. Blog listing and article pages are generated at build time, so publishing a new post currently requires a site rebuild and deployment. A future improvement is to decouple post publishing from full site builds, making it easier to drop in new posts; no CMS refactor is included in the current publishing workflow.

## Résumé Bot

The public chat is at `/chat`. Update its approved public career facts in
`utils/resumeFacts.ts`. Do not add private contact details or internal customer
information. The server uses the existing `OPENAI_API_KEY` and defaults to
`gpt-6-luna`; `RESUME_BOT_MODEL` can override it with a compatible model.
The old Radiant Quiz page and endpoint have been removed.

To smoke-test against a local fake API, run these in separate terminals:

```sh
OPENAI_API_KEY=resume-bot-test OPENAI_BASE_URL=http://127.0.0.1:4314/v1 npm run dev -- --hostname 127.0.0.1 --port 4313
node tests/resume-bot-smoke.mjs
```

This checks the request and response contract without making paid requests. Before
deploying, try a career question, a follow-up, and an out-of-scope question in an
authenticated staging environment to verify model access and answer quality.
