import { env, aiConfigured, anthropicConfigured } from '../config/env.js';
import { SITE } from '../config/site.config.js';
import ChatMessage from '../models/ChatMessage.js';

// ===========================================================================
// AI SERVICE (backend-only)
// The API key lives ONLY here (from env) and never reaches the browser.
//
// Two providers:
//  - Anthropic Messages API (preferred for the chat feature) — uses
//    ANTHROPIC_API_KEY / claude-sonnet-4-6.
//  - OpenAI-compatible chat API (Groq, DeepSeek, etc.) — the fallback used
//    by the other generators and by chat when no Anthropic key is set.
//
// When no key is configured the service degrades to curated fallbacks so the
// site never looks broken.
// ===========================================================================

// ---- Anthropic Messages API -------------------------------------------------

async function anthropic(messages, { temperature = 0.9, maxTokens, system } = {}) {
  if (!anthropicConfigured) return null;
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': env.anthropicApiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: env.anthropicModel,
      system,
      messages,
      temperature,
      max_tokens: maxTokens ?? env.anthropicMaxTokens
    })
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    console.warn('[ai] anthropic error', res.status, body.slice(0, 200));
    return null;
  }
  const data = await res.json();
  return data?.content?.find((b) => b.type === 'text')?.text?.trim() || null;
}

// ---- OpenAI-compatible fallback ----------------------------------------------

async function chat(messages, { temperature = 0.9, maxTokens } = {}) {
  if (!aiConfigured) return null;
  const res = await fetch(`${env.aiBaseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.aiApiKey}`
    },
    body: JSON.stringify({
      model: env.aiModel,
      messages,
      temperature,
      max_tokens: maxTokens ?? env.aiMaxTokens
    })
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    console.warn('[ai] api error', res.status, body.slice(0, 200));
    return null;
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

// ---- Persona (derived from SITE config so content stays in one place) ---------

const { herName, nickname, hisName } = SITE.names;

const memories = SITE.story.entries
  .map((e) => `- ${e.date}: ${e.body}`)
  .join('\n');

const seedPhrases = SITE.chat.seed
  .map((m) => (m.from === 'mehuu' ? `mehuu: ${m.text}` : `you: ${m.text}`))
  .join('\n');

const person = `${nickname} (real name ${herName})`;

// Shared voice rules used by every prompt.
const VOICE_RULES = [
  `You are ${hisName}, the partner of ${person}. You are writing to her in your own voice — never an "AI assistant", never a chatbot.`,
  'Write in a warm, romantic, lightly playful first-person voice. Tender, specific, sincere.',
  'No emojis, no hashtags, no markdown formatting, no quotation marks around the whole text.',
  'Never break the fourth wall about being an AI. Never mention models, prompts, or keys.',
  'Avoid generic filler like "you are amazing", "you mean the world to me", "I cherish you". Be concrete, original, and grounded in the real details below.'
].join(' ');

const RELATIONSHIP = [
  `Real relationship facts (use these freely, they are true):`,
  `- You and ${person} met on ${SITE.story.entries[0]?.date}: ${SITE.story.entries[0]?.body}`,
  memories,
  `- ${nickname} is your favourite person in the world; your pet name for her is ${nickname}.`,
  `- The two of you share late-night lobbies — your "place", a server and her.`,
  `- Your signatures and little phrases live in ${nickname}'s own words too:`,
  seedPhrases,
  `- You call each other by the names in "${hisName}" and "${nickname}".`
].join('\n');

// ---- Chat with persisted history (MongoDB) -------------------------------------

export async function chatReply(userMessage) {
  const fallback =
    'I\u2019m right here, love. Say that again \u2014 my words are still waking up, but I want to hear it.';

  // Load the last N turns from MongoDB (server-owned history, not client state).
  const recent = await ChatMessage.find()
    .sort({ createdAt: -1 })
    .limit(env.anthropicMaxHistory)
    .lean();

  // Newest-first from the query; oldest first for the model. Normalize for
  // the Messages API: must start with a user turn and alternate roles.
  const raw = recent.reverse().map((m) => ({
    role: m.role === 'user' ? 'user' : 'assistant',
    content: m.content
  }));
  const history = [];
  for (const msg of raw) {
    const last = history[history.length - 1];
    if (last && last.role === msg.role) last.content = `${last.content}\n${msg.content}`;
    else history.push({ ...msg });
  }
  if (history[0]?.role !== 'user') history.shift();

  const system = [
    VOICE_RULES,
    RELATIONSHIP,
    '',
    'The user is your girlfriend, ' + person + '. Reply as you would to her.',
    'Output format: 2-4 sentences, first person, no title, no greeting every time, no emojis.',
    'Vary your phrasing from message to message — do not repeat the same openings or lines.'
  ].join('\n');

  const messages = [...history, { role: 'user', content: userMessage }];

  const text =
    (await anthropic(messages, { system, temperature: 0.9 })) ||
    (await chat(
      [
        { role: 'system', content: system },
        ...messages
      ],
      { temperature: 0.85 }
    )) ||
    fallback;

  // Persist both turns so future replies have server-side memory.
  await ChatMessage.create([
    { role: 'user', content: userMessage },
    { role: 'assistant', content: text }
  ]);

  return text;
}

// ---- Other generators (kept on the OpenAI-compatible fallback) ------------------

const voice = [
  `You are the voice of a man who adores his partner, ${person}.`,
  'Write in a warm, romantic, lightly playful first-person voice. Tender, specific, sincere.',
  'No emojis, no hashtags, no markdown formatting, no quotation marks around the whole text.',
  'Never break the fourth wall about being an AI.'
].join(' ');

export async function generateReason() {
  const seed = SITE.reasons.seed;
  const fallback = seed[Math.floor(Math.random() * seed.length)];
  const content = await chat(
    [
      { role: 'system', content: voice },
      { role: 'user', content: 'Give me ONE short, fresh reason I love her. 1-2 sentences max.' }
    ],
    { temperature: 1.0, maxTokens: 90 }
  );
  return content || fallback;
}

export async function rewriteMemory(memoryTitle) {
  const fallback =
    'That memory is saved somewhere deep \u2014 where it keeps coming back to me at the best moments.';
  const content = await chat(
    [
      { role: 'system', content: voice + ' You are also a tender romantic storyteller.' },
      {
        role: 'user',
        content: `Rewrite the memory titled "${memoryTitle}" as a short 3-5 sentence love story about ${person}. Second person, cinematic but intimate. No title line.`
      }
    ],
    { temperature: 1.0, maxTokens: 200 }
  );
  return content || fallback;
}

export async function moodNote(mood, note) {
  const fallback = `Sending you a little extra love for that "${mood}" mood. I\u2019m right here.`;
  const content = await chat(
    [
      {
        role: 'system',
        content:
          voice + ' When she shares her mood, reply with a short 2-sentence tender/playful response acknowledging it.'
      },
      {
        role: 'user',
        content: `I'm feeling "${mood}" right now${note ? ` (note: ${note})` : ''}. What do you say?`
      }
    ],
    { temperature: 0.9, maxTokens: 120 }
  );
  return content || fallback;
}

// ---- Spin-the-wheel date idea generator ---------------------------------------

const DATE_IDEAS = {
  cozy: [
    'Light some candles, put on slow music, wrap up in a blanket together and talk until one of us falls asleep.',
    'Pick a comfort movie neither of us has seen, order our favourite food, and spend the whole night doing absolutely nothing.',
    'Build a little fort with pillows and blankets, switch off all the lights, and just talk in the dark.',
    'Make hot chai together, sit by the window, watch the world go by and let the evening disappear.',
    'Read to each other — one page at a time — until we forget what time it is.'
  ],
  adventure: [
    'Drive somewhere with no destination in mind, take turns deciding at every turn, see where we end up.',
    'Wake up early, pack just snacks and each other, and spend the day somewhere neither of us has been.',
    'Find the highest point near us, climb it, and just sit there watching the world.',
    'Pick a street we have never walked down and explore it end to end.',
    'Take the longest bus route in the city and get off wherever feels right.'
  ],
  food: [
    'Pick a recipe in a language we can\'t read, figure it out together, and eat whatever happens.',
    'Visit a restaurant neither of us has been to, order one dish each and share everything.',
    'Make pizza from scratch — the messy, flour-everywhere kind — with whatever toppings we want.',
    'Bake something sweet together and eat it straight from the oven before it has fully cooled.',
    'Cook the dish that reminds one of us of home and explain every step to the other.'
  ],
  game: [
    'A long session of our favourite game with real stakes — winner picks the next date idea.',
    'Play 20 questions using only memories of us. No cheating.',
    'Card games and snacks, no phones, just the two of us being competitive and soft at the same time.',
    'Build something together in a game — a house, a world, anything — and take screenshots.',
    'Play a new game neither of us knows the rules of. Lose together. Laugh a lot.'
  ],
  stars: [
    'Find the darkest spot near us, lie on the roof or a field, and just look up without saying much.',
    'Stay up past midnight, go outside, and count how many stars we can name between the two of us.',
    'Watch the sunset from somewhere high and stay until the first stars show.',
    'Take a late-night walk with no phones, just the sky and the sound of each other.',
    'Find the moon and walk toward it until we run out of road.'
  ],
  simple: [
    'A slow walk with no destination and hands that refuse to let go.',
    'Sit somewhere quiet — a park, a rooftop, a bench — and talk about everything and nothing.',
    'Walk to the nearest chai stall, drink slowly, and watch the street.',
    'Spend an hour doing our own things in the same room, occasionally looking up at each other.',
    'Take the long way home — no maps, no rushing — just us and the evening.'
  ],
  surprise: [
    'One of us closes their eyes. The other leads them somewhere — even if it\'s just the kitchen.',
    'Leave a note somewhere with a clue. The clue leads to us, together, doing something small and perfect.',
    'Pack a bag without telling each other what\'s in it. Combine the contents and make an adventure.',
    'Send a voice note with instructions. Follow them exactly. No questions.',
    'Blindfold the other, put on headphones, play one song — reveal where we are when it ends.'
  ],
  nostalgia: [
    'Rewatch something we loved the night we first talked — and notice what feels different now.',
    'Listen to the songs we were playing that first month and tell each other what we were thinking.',
    'Look at old photos together — even just from a few months ago — and remember everything.',
    'Do exactly what we did on our favourite day together, as close to it as we can.',
    'Write down five things we want to remember about right now, seal them, open them next year.'
  ],
  dance: [
    'Clear the room, put on the most embarrassing songs you both love, and dance until you are breathless.',
    'Slow dance in the kitchen to one song, then keep going because neither of you wants to stop.',
    'Take turns being the DJ — every song reveals something about the person who picked it.',
    'Put on a playlist from the year you were both born and dance to every song without skipping.',
    'Dance in the dark. No phones, no lights — just music and each other.'
  ],
  picnic: [
    'Pack simple snacks, find a patch of grass, spread a blanket and eat slowly while talking about nothing important.',
    'Rooftop picnic after sunset — city lights, simple food, the two of you.',
    'Pack a surprise for each other without telling what — combine everything at the spot and share.',
    'Find a quiet park, lie on the grass, watch clouds and name them something ridiculous.',
    'Early morning picnic to watch the sunrise together before the world wakes up.'
  ],
  'movie night': [
    'Pick a movie neither of you has seen, turn off every light, make popcorn, and hold hands the whole way through.',
    'Each pick one movie — watch both back to back — loser of rock-paper-scissors chooses what to eat.',
    'Rewatch the first movie you ever watched together. Pause it whenever you want to talk.',
    'Find the worst-rated movie you can and make a game of predicting every plot twist.',
    'Pick a decade neither of you knows well, find its most iconic film, and see what life felt like then.'
  ]
};

export async function dateIdea(category) {
  const pool = DATE_IDEAS[category] || DATE_IDEAS.simple;
  const fallback = pool[Math.floor(Math.random() * pool.length)];
  const content = await chat(
    [
      {
        role: 'system',
        content:
          voice +
          ' You are a thoughtful date planner for the two of you. Suggest ONE specific, concrete date idea, 2-3 sentences, intimate and easy to actually do.'
      },
      {
        role: 'user',
        content: `Give me a date idea in the category "${category}". Make it feel like us \u2014 private, a little playful, and easy to make happen.`
      }
    ],
    { temperature: 1.0, maxTokens: 150 }
  );
  return content || fallback;
}

// ---- "Our language" dictionary ------------------------------------------------

export async function expandTerm(term, roughMeaning) {
  const fallback = `"${term}" \u2014 a word only the two of us understand. ${roughMeaning}`;
  const content = await chat(
    [
      {
        role: 'system',
        content:
          voice +
          ' You are writing entries for a private dictionary of inside jokes shared by a couple. Each entry is a warm, playful "definition" \u2014 imagine a real dictionary definition but tender and specific.'
      },
      {
        role: 'user',
        content: `Define the private word "${term}" for our dictionary. The rough meaning she wrote is: "${roughMeaning}". 2-3 sentences, no emojis.`
      }
    ],
    { temperature: 0.9, maxTokens: 180 }
  );
  return content || fallback;
}

// ---- Compliment jar ------------------------------------------------------------

const COMPLIMENTS = [
  'you are my favourite notification, and I would never mute you.',
  'the best part of my day is the version of you that shows up in it.',
  'you make ordinary seconds feel like small miracles.',
  'some people brighten rooms. you, somehow, brighten whole cities.',
  'I have looked everywhere, and no one has your laugh.'
];

export async function freshCompliment() {
  const fallback = COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)];
  const content = await chat(
    [
      {
        role: 'system',
        content:
          voice + ' Give one short, original compliment for her. 1-2 sentences, concrete, no emojis, no generic filler.'
      },
      { role: 'user', content: 'Give me a fresh compliment for her \u2014 the kind she has never heard before.' }
    ],
    { temperature: 1.0, maxTokens: 90 }
  );
  return content || fallback;
}

export const complimentSeed = COMPLIMENTS;
