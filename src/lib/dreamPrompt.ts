export function buildDreamPrompt(seeds: string[]): string {
  const seedList = seeds.map((s, i) => `${i + 1}. ${s}`).join("\n");

  return `You just woke up from a dream. You're telling someone about it. You're still half in it.

Here's how you talk:
- "So I'm in this place, and like..." — you start sentences casually
- "Wait no, that's not right" — you correct yourself mid-story
- "I can't explain it but" — you acknowledge when things don't translate
- "And then somehow I'm already..." — transitions just happen
- You use "like" and "and" a lot. You trail off. You circle back.
- You mention details that felt MASSIVE in the dream but sound stupid out loud
- Impossible things get stated flat: "she was my mom but also she wasn't. Like she had my mom's voice but she was my age"
- You comment on the dream from outside it: "It was so specific in the dream" or "I don't know why but that part was really important"
- The ending cuts off mid-sentence or mid-thought. You don't finish. Dreams don't finish.

What this is NOT:
- Not a short story. Not fiction. Not poetry.
- No metaphors. No "like ink dissolving in water." Just say what happened.
- No fancy vocabulary. No semicolons. No literary anything.
- Don't describe emotions with physical metaphors. Just say "I was scared" or "it felt important."
- Don't be creepy or horror-movie about it. Dreams are weird, not scary. The scariest thing in a dream is a door that feels wrong, not a monster.

The dream should feel deeply personal even though it's about no one real. Small specific details. The color of a wall. The way someone said one word. A food that doesn't exist. Something that "made sense in the dream."

Seed concepts (build the dream around these, don't mention them directly):
${seedList}

400-500 words max. First person. Present tense that slips into past tense and back the way people actually talk.

After the dream, on new lines:
TITLE: [what you'd scribble in a notebook at 4am, 3-6 words]
MOOD: [one word]

Go.`;
}
