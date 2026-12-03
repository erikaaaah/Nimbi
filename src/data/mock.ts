/**
 * Placeholder content taken from the Week 6 wireframes. Everything here is
 * replaced by real data (the assistant, the avatar renderer, estimates) later.
 */

export const exampleBuilds = [
  { name: 'Cardboard knight', stats: '5 hrs · $14 · no sewing, cardboard and glue' },
  { name: 'Bramble witch', stats: '6 hrs · $28 · all secondhand, hand sewn' },
  { name: 'Paper wasp', stats: '12 hrs · $61 · machine sewn, wired wings' },
];

/** The Studio's objects, in room order. Later ones are v1.1. */
export const studioRooms = [
  { key: 'stats', name: 'Stats', empty: '0 hrs · $0 · no builds yet' },
  { key: 'bench', name: 'The bench', empty: 'No avatars yet · add your first' },
  { key: 'trove', name: 'The trove', empty: 'Explore finished designs for inspiration' },
  { key: 'pinboard', name: 'The pinboard', empty: '0 materials · nothing found yet' },
  { key: 'tools', name: 'The tool rack', empty: 'No tools added yet' },
  { key: 'collection', name: 'The collection', empty: 'No costumes yet' },
  { key: 'workbench', name: 'The workbench', empty: 'No active build' },
  { key: 'yours', name: 'Make it yours', empty: 'v1.1 · wall, statement, playlist', later: true },
  { key: 'scene', name: 'The scene dock', empty: 'v1.1 · once there’s a set in it', later: true },
] as const;

export const menuItems = [
  { name: 'The Studio', hint: 'home, the room', href: '/studio' },
  { name: 'Avatars', hint: 'who you design for' },
  { name: 'The collection', hint: 'what you’ve made' },
  { name: 'The trove', hint: 'designs to start from' },
  { name: 'Sourcing list', hint: 'what to find' },
  { name: 'Build steps', hint: 'what to do next' },
  { name: 'The tool rack', hint: 'what you own' },
  { name: 'Make for others', hint: 'open your studio, sell what you’ve made' },
  { name: 'The Hallola app', hint: 'Discover, Market, + Post, Projects, Profile', href: '/discover' },
  { name: 'Onboarding', hint: 'welcome, create account, the first questions', href: '/onboarding' },
  { name: 'Design system', hint: 'every token and component, for the team', href: '/design-system' },
] as const;

export const ideaPrompts = ['Scary', 'Funny', 'Something that flies'];

export const changeOptions = ['Color', 'Fabric', 'The hood', 'The panels'];

export const FREE_SKETCHES = 3;

export const estimate = {
  time: { label: 'Time', value: '5–9 hrs', note: 'based on the features and detail in your design' },
  cost: { label: 'Cost', value: '$45–$90', note: 'estimated materials for the costume you described' },
  skillGaps: { label: 'Skill gaps', value: '1', note: 'machine sewing, for the shoulder loops' },
};

export const simplifyOptions = [
  { name: 'Quick version', keeps: 'Keeps the hood and panels, drops the tail', hours: '2 hrs', cost: '$38' },
  { name: 'Fewer pieces', keeps: 'Keeps everything, simpler panel shapes', hours: '3 hrs', cost: '$44' },
  { name: 'Reuse what you own', keeps: 'Keeps all of it, uses the hoodie you have', hours: '4 hrs', cost: '$21' },
];

export const skillGapOptions = [
  {
    name: 'Learn it',
    body: 'Written steps, a 4-minute video and a practice seam on scrap fabric, built into step 6. You will need a machine: mark one you can borrow on the tool rack.',
    delta: '+ 40 min · same cost',
    action: 'Learn it in step 6',
  },
  {
    name: 'Design around it',
    body: 'The loops are glued and riveted instead. Redrawn on your avatar with new hours and cost.',
    delta: '− 20 min · + $3 · looks almost the same',
    action: 'Show me this version',
  },
  {
    name: 'Hand that step to a maker',
    body: 'Only the loops go out. A maker nearby sews them and sends them back.',
    delta: 'about $25 · about a week',
    action: 'Find a maker',
  },
];

export const nextActions = [
  { name: 'Download your tech pack', hint: 'Get the directions, materials, and build steps', primary: true },
  { name: 'Create a maker brief', hint: 'Prepare the design and fit information to send' },
  { name: 'Save to your collection', hint: 'Keep this avatar and costume together' },
  { name: 'Create a character card', hint: 'Add a name, story, scene, and final stats' },
  { name: 'Start a new design', hint: 'Begin another costume from a blank slate', href: '/design' },
  { name: 'Add a new avatar', hint: 'Create another person or pet to design for' },
] as const;
