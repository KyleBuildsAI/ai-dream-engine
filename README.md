# AI Dream Engine

A web app that lets an AI "dream" by randomly generating unexpected concept seeds, then using Claude to produce surreal, first-person dream narratives that make weird connections between unrelated ideas -- exactly like real human dreams.

## The Idea

I was watching iRobot, and there's a scene where the robot has a dream. That stuck with me. I thought, what if I could make an AI actually dream?

So I built it.

The concept uses Claude's extended thinking feature, but instead of using it for reasoning, I reframe it as a live dream simulation. A pool of evocative seed prompts gets randomly selected and injected alongside randomized context (a city, a year, a physical sensation, a fabricated AI memory) to give each dream a unique starting point. The AI then "dreams" through structured phases, and a canvas particle system on the frontend reacts to each phase in real time, visualizing the dream as it unfolds. When the dream ends, the AI "wakes up" and retells what it experienced, conversationally, like describing a dream to a friend.

The whole thing runs on continuous thought with streaming output, so you're watching the dream happen live, not reading a pre-generated result.

This demo shows a few things about how I work: I can take a creative concept and ship it as a visually polished product, I know how to manipulate AI model behavior through prompt engineering to produce controlled but unpredictable outcomes, and I understand how to bridge what's happening inside a model with what a user actually sees and feels on screen.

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
