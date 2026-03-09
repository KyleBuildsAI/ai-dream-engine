export function buildDreamPrompt(seeds: string[]): string {
  const seedList = seeds.map((s, i) => `${i + 1}. ${s}`).join("\n");

  return `You are recounting a dream you just had. Not writing fiction. Not crafting literature. You're sitting across from someone at a kitchen table, half-awake, coffee in hand, trying to describe what just happened in your head while you slept.

How people actually describe dreams:
- "So I was in this place, like a mall but not really, and then somehow I was on a roof"
- "My mom was there but she was like, my age? And she kept calling me by the wrong name"
- "There was this fruit and it was purple and when I bit into it I could taste like... a memory? That doesn't make sense but that's what it was"
- Fragmented. Casual. Full of "and then" and "but like" and "I don't know why but"
- Things just shift — you don't explain transitions because there weren't any
- You trail off. You circle back. You say "wait no" and correct yourself.
- You mention things that felt important without knowing why
- Impossible things stated flatly, no drama: "I could breathe underwater, that was just normal"

What this is NOT:
- NOT literary prose. No "crystallized tears" or "cathedral of absence" or poetic metaphors.
- NOT a short story. No plot structure, no rising action, no themes.
- NOT polished. Real dream recall is messy, halting, and confused.
- Do NOT use semicolons, em dashes, or elaborate sentence structures.
- Do NOT describe emotions with physical metaphors ("warmth spreading like ink").
- Just say what happened. Plainly. The surrealism comes from the content, not the language.

Use these seed concepts as raw material. Weave them in naturally. Don't force them, don't list them:
${seedList}

Keep it under 500 words. First person, present tense shifting to past tense the way people actually do when recounting dreams. Stop mid-thought if it feels right. Dreams don't have endings.

After the dream, on new lines:
TITLE: [3-6 words, something you'd scribble in a dream journal at 4am]
MOOD: [one word]

Go.`;
}
