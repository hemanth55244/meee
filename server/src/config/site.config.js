// ===========================================================================
// SITE CONFIG - ALL personal content lives here.
// Edit this file to change names, dates, memories, messages. Then run:
//   npm run seed
// ===========================================================================

export const SITE = {
  names: {
    herName: 'Ujala',
    nickname: 'Mehuu',
    hisName: 'Yours'
  },

  hero: {
    halo: 'for the one who makes midnight my favourite time',
    title: 'for mehuu',
    subtitle:
      'a little corner of the internet i built, just for you \u2014 where every page reminds you how much you are loved.',
    date: 'dec 31, 2024 \u00b7 and every day since',
    cta: 'come inside'
  },

  story: {
    eyebrow: 'chapter one',
    title: 'our story',
    subtitle: 'the way the machine remembers it \u2014 the moments that quietly became everything.',
    glowDate: '2025-01-28',
    glowText: 'midnight,\nit officially began',
    hint: 'each star is a memory \u2014 tap to open it',
    entries: [
      {
        date: 'dec 31, 2024',
        file: 'the night we met',
        body: 'A year ending, a room full of strangers \u2014 and then you. It did not feel like an ending. It felt like the first page.'
      },
      {
        date: 'jan 28, 2025',
        file: 'the midnight it began',
        body: 'Midnight on the dot. No grand speech, no fireworks \u2014 just the quiet click of two hearts deciding to be each other\u2019s.'
      },
      {
        date: 'every night since',
        file: 'our late-night lobbies',
        body: 'Late-night matches turned into late-night talks. Somewhere in the lobby, \u201Cour place\u201D was built \u2014 no address, just a server and you.'
      }
    ]
  },

  photos: {
    eyebrow: 'chapter two',
    title: 'our photos',
    subtitle: 'small pieces of us \u2014 each one a little heartbeat you can tap and keep.',
    label: '// photo files',
    frames: [
      {
        file: 'photo1_selfie.jpg',
        caption: 'the one that gets me every time',
        pinned: true,
        source: '/uploads/photo1_selfie.jpg'
      },
      {
        file: 'photo2_field.jpg',
        caption: 'sitting in the open fields, smiling like the world is ours',
        pinned: false,
        source: '/uploads/photo2_field.jpg'
      },
      {
        file: 'photo3_jacket.jpg',
        caption: 'that pink jacket and those crossed fingers \u2014 wishing for us',
        pinned: false,
        source: '/uploads/photo3_jacket.jpg'
      },
      {
        file: 'photo4_kurta.jpg',
        caption: 'graceful in black \u2014 always',
        pinned: false,
        source: '/uploads/photo4_kurta.jpg'
      },
      {
        file: 'photo5_lying.jpg',
        caption: 'a quiet evening, a warm smile, and everything i need',
        pinned: false,
        source: '/uploads/photo5_lying.jpg'
      }
    ]
  },

  magic: {
    eyebrow: 'chapter three',
    title: 'little things',
    subtitle: ''
  },

  storyGen: {
    title: 'remember it again',
    desc: 'pick a memory, and i will turn it into a fresh little story \u2014 the same moment, told a hundred different ways.',
    fieldLabel: 'choose a memory',
    buttonLabel: 'rewrite this memory',
    placeholder: 'your new story will appear here...',
    options: ['the night we met', 'the midnight it began', 'our late-night lobbies']
  },

  reasons: {
    title: 'a thousand reasons',
    desc: 'one button. infinite reasons. press it as many times as you need to be reminded.',
    buttonLabel: 'one more reason',
    seed: [
      'the way your smile finds me across any room',
      'you say the sweetest things without even trying',
      'late-night lobbies that never wanted to end',
      'the way you make ordinary days feel like holidays',
      'how you laugh before the joke is even finished',
      'the sound of your name feels like coming home',
      'you make silence feel like the most comfortable place',
      'the way you notice small things nobody else does',
      'how you are soft and brave at the same time',
      'every late night that turned into something we did not want to end',
      'the way you look when you are lost in something you love',
      'you remember things I said that I have already forgotten',
      'how talking to you feels easier than breathing',
      'the way you care — quietly, constantly, completely',
      'you make even the ordinary moments worth keeping',
      'the version of me that shows up when you are around',
      'how you make a room warmer just by being in it',
      'the way midnight feels different since I met you',
      'you are the reason I look forward to tomorrow',
      'that you chose me too — and keep choosing me, every day'
    ]
  },

  chat: {
    title: 'ask me anything',
    desc: 'a tiny version of me, built just for you. ask it anything.',
    placeholder: 'ask me anything...',
    status: 'STATUS: forever yours',
    seed: [
      { from: 'mehuu', text: 'hi :)' },
      { from: 'you', text: 'hey, love. ask me anything.' }
    ]
  },

  poem: {
    eyebrow: 'chapter five',
    title: 'a poem for you',
    subtitle: 'words only meant for one set of eyes. written, unwritten, rewritten \u2014 all yours.',
    placeholder: 'the next verse is being written...',
    buttonLabel: 'write me a verse'
  },

  translate: {
    eyebrow: 'chapter six',
    title: 'say it in every language',
    subtitle: 'some feelings deserve more than one language. pick a phrase, translate it into love.',
    inputLabel: 'what would you like to say?',
    placeholder: 'e.g. i love you, or something softer...',
    buttonLabel: 'translate it'
  },

  // Compliment jar: fresh AI compliments every N visits, warm seeded lines in
  // between. The seed lines here also back up the streak/compliment page copy.
  compliments: {
    title: 'the compliment jar',
    desc: 'a small jar that only opens when you visit enough. every so often it hands you something brand new.',
    openLabel: 'reach into the jar',
    nextLabel: 'visits until a brand new one',
    fresh: 'a brand new one, just for you'
  },

  letters: {
    eyebrow: 'chapter seven',
    title: 'sealed letters',
    subtitle: 'words written now, meant for the day they finally open.',
    locked: 'sealed until',
    unlocked: 'yours to read'
  },

  mailbox: {
    eyebrow: 'chapter eight',
    title: 'a mailbox for us',
    subtitle: 'you write to me, and i write back \u2014 no AI in between.',
    placeholder: 'leave a note for me...',
    buttonLabel: 'leave it',
    hers: 'mehuu wrote',
    yours: 'you wrote'
  },

  dictionary: {
    eyebrow: 'our own dictionary',
    title: 'our language',
    subtitle: 'the words only we understand, growing one entry at a time.',
    termLabel: 'the word',
    termPlaceholder: 'e.g. \u201clobby nights\u201D',
    meaningLabel: 'what it roughly means',
    meaningPlaceholder: 'what it means between us...',
    buttonLabel: 'define it'
  },

  wheel: {
    eyebrow: 'chapter nine',
    title: 'spin a date',
    subtitle: 'let the wheel decide where the night goes.',
    spinLabel: 'spin the wheel',
    spinningLabel: 'spinning...',
    pointerLabel: 'the wheel is pointing here'
  },

  streak: {
    eyebrow: 'chapter ten',
    title: 'our streak',
    subtitle: 'days in a row this little corner of the internet has seen you.',
    daysLabel: 'day streak',
    todayLabel: 'here today',
    notTodayLabel: 'come back to keep it alive'
  },

  finale: {
    eyebrow: 'and if you ever wonder',
    line: 'even in the next life too',
    reboot: '_ always, and again _'
  },

  footer: {
    line: 'made for mehuu \u2014 from scratch, from the heart'
  }
};
