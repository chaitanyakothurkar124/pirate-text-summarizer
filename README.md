# Pirate Text Summarizer (OpenAI + Effects)

A pirate-themed AI summarizer with animated UI, sound effects, and secure server-side OpenAI integration.

## Features

- Real GPT API summarization via backend route (`/api/summarize`)
- Pirate-themed animated visuals (waves, glow, styled badges)
- Built-in sound effects (toggleable)
- Mobile-friendly responsive layout

## Setup

1. Open terminal in this folder.
2. Install dependencies:

```bash
npm install
```

3. Edit `.env` and set your API key:

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-5.2
PORT=3000
```

4. Start the app:

```bash
npm start
```

5. Open [http://localhost:3000](http://localhost:3000)

## Notes

- The app now requires GPT API connectivity for summarization.
- Your API key stays on the server and is never exposed to browser JavaScript.
