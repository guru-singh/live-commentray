# Live Commentary Agent

A small Node.js app that generates live-commentary style X drafts for an event.

## What it does

- accepts an event name, location, draft number, and optional manual notes
- uses OpenAI tool-calling
- calls mock search tools for X, Reddit, Instagram, and Facebook
- returns:
  - `draft_post`
  - `why_this_post`
  - `sources_used`
  - `image_prompt` on every 5th draft
- includes a one-page dashboard

## Notes

This bundle is ready to run, but the social platform connectors are currently mocked.
Replace the mock code in:

- `src/tools/x.js`
- `src/tools/reddit.js`
- `src/tools/instagram.js`
- `src/tools/facebook.js`

with your real API integrations.

## Setup

```bash
npm install
cp .env.example .env
# add your OPENAI_API_KEY into .env
npm run dev
```

Open:

```txt
http://localhost:3000
```

## API

### POST `/generate`

Example body:

```json
{
  "eventName": "Holi Splash 2026",
  "location": "Mumbai",
  "draftNumber": 5,
  "manualNotes": [
    "Crowd is entering early",
    "People seem excited about styling and entry buzz"
  ]
}
```

## Suggested next upgrades

- replace mocks with real X / Reddit / Meta integrations
- add auth
- save outputs in a database
- add a batch mode to generate 5 drafts at once
- add direct posting workflow later
