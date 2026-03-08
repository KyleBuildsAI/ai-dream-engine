# AI Dream Engine

A web app that lets an AI "dream" by randomly generating unexpected concept seeds, then using Claude to produce surreal, first-person dream narratives that make weird connections between unrelated ideas -- exactly like real human dreams.

## How It Works

1. **Seed Generation** -- The engine randomly selects 3-9 concept seeds from a pool of 400+ entries spanning places, people, objects, sensations, events, abstract concepts, temporal phenomena, nature, textures, and sounds.
2. **Dream Prompt** -- Seeds are fed to Claude with a carefully crafted system prompt that forces first-person, stream-of-consciousness, surreal narrative output. No "helpful assistant" mode -- genuine dreaming.
3. **Dream Journal** -- Dreams are displayed with atmospheric UI and stored in localStorage for browsing across sessions.
4. **Go Deeper** -- Re-enter any dream to explore its hidden layers, with each depth level revealing more of the dream's architecture.

## Setup

```bash
# Clone the repository
git clone <repo-url>
cd ai-dream-engine

# Install dependencies
npm install

# Add your Anthropic API key
cp .env.local.example .env.local
# Edit .env.local and add your key

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push to a GitHub repository
2. Connect the repo to [Vercel](https://vercel.com)
3. Add `ANTHROPIC_API_KEY` as an environment variable in Vercel project settings
4. Deploy

## Customize

- **Add seeds**: Edit `src/lib/seeds.ts` to add new concept seeds to any category
- **Modify the dream prompt**: Edit `src/lib/dreamPrompt.ts` to change how Claude dreams
- **Adjust UI**: Tailwind config in `tailwind.config.ts` defines the dream color palette and animations

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Anthropic Claude API (Claude Sonnet 4)

## Requirements

- Node.js 18+
- Anthropic API key
