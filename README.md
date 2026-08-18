# ReelMind AI
*Turn scrolling signals into meaningful learning opportunities.*

## Problem
Short-form content (Reels, TikToks, Shorts) captures immense attention, but the platforms optimize for engagement and entertainment, not education. When a student shows interest in a technical topic, the algorithm often feeds them repetitive, surface-level content (memes, lifestyle videos) or clickbait, rather than structured learning paths.

## Solution
ReelMind AI analyzes a user's interaction history with short-form content to infer their **broader underlying interests**, filtering out hype and clickbait to recommend high-quality, practical educational content.

## Key AI Features
- **Semantic Analysis**: Goes beyond simple keyword matching to understand the context, educational value, and true signal behind a piece of content.
- **Broader Interest Inference**: Looks at the pattern across multiple interactions to identify genuine career or technical interests.
- **The "Java Trap" Prevention**: If a user interacts with a Java meme, a software engineering lifestyle video, and a laptop comparison, the system doesn't just recommend another Java video. It infers a broader interest in "Software Engineering" and recommends adjacent, higher-value content like system design or career prep.
- **Quality & Hype Filter**: Actively rejects clickbait ("10 AI tools that will get you a job in 24 hours!") in favor of specific, practical tutorials.

## Tech Stack
- React 18 + TypeScript
- Vite
- Tailwind CSS 3
- Gemini 1.5 Flash API (for AI analysis)
- Lucide React (Icons)

## Setup Instructions
1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env`
4. Add your Gemini API key to `.env` (`VITE_GEMINI_API_KEY`)
5. Run the development server: `npm run dev`

## Architecture & Fallback
The application uses the Gemini API for live analysis. If the API key is not provided or the API is unavailable, the system automatically falls back to a **Local Intelligence Engine** that mimics the AI's logic using pre-computed semantic maps and signal weighting algorithms. This ensures the demo always works.

## Demo Scenario: The Built-in Trap
The initial state is designed to test the AI's reasoning:
1. The user has interacted with: a Java meme, a developer lifestyle video, an interview meme, and a laptop comparison.
2. The *current* reel is another Java meme.
3. **The Trap**: A naive system would recommend "Learn Java in 24 hours" because of keyword frequency.
4. **The Result**: ReelMind infers "Software Engineering & Technology" and recommends System Design (HLD) or Cloud deployment content instead, actively rejecting the hype-driven Java recommendation.
