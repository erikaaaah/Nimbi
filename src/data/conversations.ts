/**
 * Conversations from the Figma inbox screens (I1, I2, I2k, I2m, I2r, I2v, I2n, I2s).
 * Each id is what the Inbox and "Message …" buttons link to.
 */
import type { ImageSourcePropType } from 'react-native';

import { photos, type PersonId } from './hallola';
import { lib } from './library';

/** A quote as it shows in a thread (the card the maker sends from K4). */
export type QuoteCard = { total: string; deposit?: string; ready?: string; fit?: string | null; note?: string };

/** A review left after a deal (R1): stars out of 5 and what went well. */
export type ReviewCard = { stars: number; praise?: string[]; note?: string };

/** A picture in a chat bubble, with what it shows for screen readers. */
export type ChatPhoto = { image: ImageSourcePropType; label: string };

/**
 * A chat bubble, or a quote card when `quote` is set (its `text` is then unused). `images` is a set of pictures sent
 * together. `review` is a review card (its `text` is then unused). Like a text thread, a picture goes in its own message with empty `text`, and shows without a bubble.
 */
export type Message = {
  mine: boolean;
  text: string;
  quote?: QuoteCard;
  review?: ReviewCard;
  image?: ImageSourcePropType;
  imageLabel?: string;
  images?: ChatPhoto[];
  checkout?: string;
  meet?: MeetInvite;
};
/** An invite to meet that the other person sends: what for, when and where, and your answer. */
export type MeetInvite = { about: string; when: string; where: string; answer?: 'yes' | 'another time' };

/**
 * A price agreed in a chat, with a checkout link the maker sends (`Message.checkout` is its id).
 * Checkout and Order placed read it instead of a Market listing.
 */
export type Deal = { id: string; seller: PersonId; title: string; short: string; price: number; image: ImageSourcePropType; ships: string; shipsDay: string; about?: string };
export const deals: Record<string, Deal> = {
  'ana-ears': { id: 'ana-ears', seller: 'ana', title: 'Silicone ears', short: 'Silicone elf ears, from the Forest elf', price: 50, image: lib.elfSunlight.image, ships: 'Ships tomorrow',
    shipsDay: 'Tomorrow',
    about:
      'Flexible, reusable prosthetic. Latex-free, water resistant, lightweight and ultra realistic. Handmade to the highest standard, with super fine edges for a professional, seamless finish.',
  },
};

/** The note a bought piece gets in a project: what it is, then who it's from and what you paid. */
export const boughtNote = (d: Deal, sellerFirst: string, money: (n: number) => string) =>
  [d.about, `Bought from ${sellerFirst} · ${money(d.price)}`].filter(Boolean).join('\n');

/**
 * Demo replies: asking a maker about a piece plays out a scripted chat. Each of your messages gets
 * the next set of replies, a moment later, as if they wrote back. Keyed `<person>:<piece>:<buy|how>`.
 */
export const scripted: Record<string, Omit<Message, 'mine'>[][]> = {
  // Rosa's meadow fairy wings: you're making your own and ask how hers are built.
  'rosa:Wings:how': [
    [
      {
        text: 'Yes! I use sturdy wire like 9-gauge or 12-gauge galvanized wire for the main outline so it holds its shape without bending too easily. Lighter wire (like 16- to 20-gauge) works better for inner wing veins and detailing.',
      },
    ],
    [{ text: 'Np, let me know how it works out 😊🧚' }],
    // You've built the wire frame and ask for help with the next part.
    [
      { text: "Sure, let's meet next week and I'll show you how to shape and sew the fabric" },
      { text: '', meet: { about: 'Shaping and sewing the wing fabric', when: 'Tuesday, December 15 · 4:00 PM', where: 'Video call' } },
    ],
  ],
  'ana:Silicone ears:buy': [
    [{ text: "I know they're kinda pricy, but they took me forever to make! They stay on really well and are comfy. I could do $50" }],
    [{ text: 'Great, I can ship them tomorrow!' }, { text: '', checkout: 'ana-ears' }],
  ],
};

export type Context =
  | { kind: 'request'; label: string; title: string; rows: { label: string; value: string }[]; action: string }
  | { kind: 'about'; label: string; title: string; detail: string };

export type Conversation = {
  id: string;
  with: PersonId;
  /** Whose phone we're looking at, when it isn't Marisol's. */
  view?: string;
  tag?: string;
  preview?: string;
  when?: string;
  context?: Context;
  messages: Message[];
};

export const conversations: Conversation[] = [
  {
    id: 'dev',
    with: 'dev',
    tag: 'Swap',
    preview: 'Swap offer: paint set for foam',
    when: '1h',
    context: { kind: 'about', label: 'Swap offer', title: 'Paint set for EVA foam offcuts', detail: 'Meet Sat, Nov 7 · Fruitvale BART' },
    messages: [{ mine: false, text: 'Swap offer: paint set for foam' }],
  },
  {
    // Signed in, this takes Dev's place in the inbox: Kai offers mj__rose a used paint set for her foam fabric.
    id: 'kai-paint',
    with: 'kai',
    tag: 'Swap',
    preview: 'Swap offer: used paint set for your foam fabric',
    when: 'Now',
    context: { kind: 'about', label: 'Swap offer', title: 'Used paint set for your foam fabric', detail: 'Liquitex acrylic inks, Createx and Golden paints' },
    messages: [
      {
        mine: false,
        text: "Hi mj__rose! I saw your leftover foam fabric. Would you swap some for a used paint set? It's a box of Liquitex acrylic inks plus Createx and Golden airbrush paints.",
      },
      {
        mine: false,
        text: '',
        image: photos.kaiPaintSet,
        imageLabel: 'The used paint set: a box of Liquitex acrylic inks, three ink bottles, and bottles of Createx and Golden airbrush paint',
      },
      { mine: false, text: 'Happy to meet up or ship it. Let me know which colors of foam you can spare!' },
    ],
  },
  {
    id: 'marisol',
    with: 'marisol',
    view: "Sam's view",
    tag: 'Commission',
    preview: 'Request: Vigilante chest armor painted',
    when: '3h',
    context: {
      kind: 'request',
      label: 'Commission request',
      title: 'Space cowboy chest plate · for Leo',
      rows: [
        { label: 'Wearer', value: 'Leo' },
        { label: 'Needed by', value: 'Sat, Nov 21' },
        { label: 'Age', value: '10' },
        { label: 'Budget', value: '$150–$250' },
        { label: 'Measurements', value: '6 added' },
      ],
      action: 'Write a quote',
    },
    messages: [
      { mine: false, text: 'Hi! My son wants to be a space cowboy for his birthday party. Can you do a chest plate he can run around in?' },
      { mine: true, text: "Definitely. I'll use 6mm foam on the sides so it bends. Quote coming tonight." },
    ],
  },
  {
    // Stand-in for signed-in accounts: takes Marisol's place in the inbox (see Inbox).
    id: 'domino',
    with: 'domino',
    tag: 'Commission',
    preview: 'Request: Vigilante armor pieces / Mask / Escrima sticks',
    when: 'Now',
    context: {
      kind: 'request',
      label: 'Commission request',
      title: 'Vigilante armor pieces / Mask / Escrima sticks',
      rows: [
        { label: 'Wearer', value: 'Domino' },
        { label: 'Needed by', value: 'Fri, Oct 30' },
        { label: 'Age', value: '23' },
        { label: 'Budget', value: '$75–$150' },
      ],
      action: 'Write a quote',
    },
    // mj__rose and Domino's conversation, as written down for the demo. mj__rose is "mine".
    messages: [
      {
        mine: false,
        text: 'Hi, love your work. I am working on a vigilante cosplay but need custom armor pieces, mask, and his iconic escrima sticks. Think this can be done by Halloween?',
      },
      { mine: true, text: 'Hi Domino, thank you! Yes, Oct 30 works.' },
      { mine: true, text: '', quote: { total: '$150', ready: 'Fri, Oct 30', fit: 'From measurements' } },
      {
        mine: true,
        text: 'I do have spare armor pieces I can adjust to your measurements so it moves with you, a mask, and escrima sticks I could make with a PVC pipe. Which armor pieces do you need?',
      },
      { mine: false, text: 'Just my chest, back, and forearms. Don’t think I want to do knee pads. Lol' },
      { mine: false, text: 'Here is a rough idea for what I was thinking.' },
      {
        mine: false,
        text: '',
        image: photos.vigilanteSketch,
        imageLabel: 'Sketch of the vigilante costume: chest and back armor, forearm guards, a mask and escrima sticks',
      },
      { mine: true, text: 'I like this vibe, I will see what I can do.' },
      { mine: true, text: 'Here is what I was thinking, mainly used inspo from the pictures you provided. Thoughts?' },
      {
        mine: true,
        text: '',
        image: photos.dominoConcept,
        imageLabel: 'Concept sheet: the vigilante in black with blue across the chest, the chest and back plates, mask and escrima sticks',
      },
      { mine: false, text: 'Great! I like the placements of the blue.' },
      { mine: false, text: 'Work your magic!' },
      { mine: true, text: 'Heyyyy! Here is the progress so far for mask, originally was gonna use felt but it felt too uncomfortable. Faux leather version is much better!' },
      {
        mine: true,
        text: '',
        image: photos.dominoMaskProgress,
        imageLabel: 'Two black masks in progress: the felt one above, the faux leather one below',
      },
      { mine: false, text: 'Cool cool! Look more sleek with the faux leather.' },
      { mine: false, text: 'YOOOOO NICE' },
      { mine: true, text: 'Here are all the final pieces, shipping them tmr' },
      {
        mine: true,
        text: '',
        images: [
          { image: photos.dominoBackArmor, label: 'Finished back plate, black with a blue top' },
          { image: photos.dominoChestArmor, label: 'Finished chest plate, black with a blue top' },
          { image: photos.dominoForearmGuards, label: 'Finished forearm guards, black' },
          { image: photos.dominoMask, label: 'Finished black mask' },
          { image: photos.dominoEscrimaSticks, label: 'Escrima sticks, crossed, glowing blue at the ends' },
        ],
      },
      { mine: false, text: 'Got the costume! Getting so many compliments. Thank you so much mj__rose!' },
      {
        mine: false,
        text: '',
        images: [
          { image: photos.dominoWearing1, label: 'Domino in the full costume, holding the escrima sticks' },
          { image: photos.dominoWearing2, label: 'Domino in the mask, an escrima stick glowing over the shoulder' },
        ],
      },
      {
        mine: false,
        text: '',
        review: { stars: 5, praise: ['On time', 'As described', 'Great communication', 'Good quality', 'Would deal again'] },
      },
    ],
  },
  {
    id: 'dani',
    with: 'dani',
    tag: 'Order',
    preview: 'Order shipped · tracking added',
    when: 'Yesterday',
    context: { kind: 'about', label: 'About a tutorial', title: 'Sew a simple lined cape', detail: 'Video · 14 min' },
    messages: [
      { mine: true, text: "Hi Dani! Loved the wig tutorial. Does the gel hold up outside, if it's damp on Halloween night?" },
      {
        mine: false,
        text: "Thanks! Yes, use a strong-hold gel and finish with hairspray. Mine held through a whole outdoor convention. Pin the tallest spikes from inside if it's windy.",
      },
    ],
  },
  {
    id: 'ana',
    with: 'ana',
    tag: 'Chat',
    preview: 'Love your wings! How did you hinge them?',
    when: 'Mon',
    messages: [{ mine: false, text: 'Love your wings! How did you hinge them?' }],
  },
  {
    id: 'alex',
    with: 'alex',
    tag: 'Question',
    preview: "Can you work from my measurements? Off-the-rack never fits my shoulders.",
    when: 'Sun',
    messages: [{ mine: false, text: "Can you work from my measurements? Off-the-rack never fits my shoulders." }],
  },
  {
    id: 'rosa',
    with: 'rosa',
    context: { kind: 'about', label: 'Commission · Fairy wings', title: 'Fairy wings for Mia', detail: 'ready Wed, Oct 29' },
    messages: [
      { mine: true, text: 'Mia tried the wings on and loves them! Could the straps be a little shorter so they sit higher?' },
      { mine: false, text: "Easy fix: I'll take an inch off the elastic. Try-on photo coming Monday." },
    ],
  },
  {
    id: 'dani-velvet',
    with: 'dani',
    context: { kind: 'about', label: 'For sale · 1960s velvet', title: '1960s velvet, 3 yd, emerald', detail: '$45' },
    messages: [
      { mine: true, text: "Hi! Is the velvet stretchy at all? I'm making a cape for my son's space cowboy costume." },
      { mine: false, text: "No stretch, it's a cotton velvet with a heavy drape. Perfect for a cape, and there's enough for a full circle." },
    ],
  },
  {
    id: 'sam',
    with: 'sam',
    context: { kind: 'about', label: 'Commission · Space cowboy chest plate', title: 'Chest plate for Leo', detail: 'Waiting on Sam’s quote · ready Nov 21' },
    messages: [
      { mine: true, text: 'Hi! My son wants to be a space cowboy for his birthday party. Can you do a chest plate he can run around in?' },
      { mine: false, text: "Definitely. I'll use 6mm foam on the sides so it bends. Quote coming tonight." },
    ],
  },
];

/** The inbox list (I1), in order. */
// The example chats in the Inbox. Marisol's (Domino's, signed in), Ana's and Alex's were cleared for the demo;
// their conversations stay here for the screens that link to them.
export const inbox = ['dev', 'dani'].map((id) => conversations.find((c) => c.id === id)!);

export const conversationById = (id: string) => conversations.find((c) => c.id === id);
