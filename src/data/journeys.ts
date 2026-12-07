// Where Protecting the Wild was filmed, stop by stop, as each episode page describes it.
// Places are as precise as the text: "Queensland" gets a pin in Queensland, not at a guessed town.
// Animals link to the Animal Hub only where the hub has that species.
const P = {
  qld: ['Queensland, Australia', -22.4, 146.6],
  nm: ['New Mexico', 34.4, -106.1],
  bc: ['British Columbia, Canada', 53.7, -125.2],
  cascades: ['The Cascades', 47.9, -121.2],
  pr: ['Puerto Rico', 18.22, -66.5],
};

export const SEASON4 = {
  title: 'Season 4 is on the air',
  href: '/video/wild-kingdom-protecting-the-wild-returns-for-season-4-on-nbc',
  text: 'Peter and Dr. Rae travel from the rainforests of Costa Rica and the wilderness of Alaska to the beaches of Queensland, the tropical forests of Puerto Rico, and across California and Utah.',
  images: ['/media/b/2026/10/WLK_402_PR_STILL_01-768x432.jpg', '/media/b/2026/10/WLK_407_PR_STILL_05-768x432.jpg', '/media/b/2026/10/WLK_401_PR_STILL_09-768x432.jpg'],
  animals: ['jaguar', 'grizzly-bear', 'koala', 'bairds-tapir', 'sea-otter'],
  stops: [
    ['Costa Rica', 9.9, -84.1, 'Rainforests'],
    ['Alaska', 61.0, -149.0, 'Wilderness and iceberg seas'],
    [...P.qld, 'Beaches'],
    [...P.pr, 'Tropical forests'],
    ['California', 36.8, -119.4, 'Remarkable landscapes'],
    ['Utah', 39.3, -111.6, 'Remarkable landscapes'],
  ],
};

export const JOURNEYS = [
  { clip: 'feeding-time', animals: ['giant-panda', 'koala', 'gray-wolf'], stops: [
    ['San Diego, California', 32.72, -117.16, 'Bamboo for giant pandas'],
    [...P.qld, 'Eucalyptus for koalas'],
    [...P.nm, 'Food for Mexican gray wolves'],
    ['Mexico', 21.5, -100.5, 'Rescued spider monkeys'],
  ] },
  { clip: 'captures-for-conservation', animals: ['gray-wolf', 'canada-lynx', 'bighorn-sheep', 'american-alligator'], stops: [
    [...P.nm, 'A helicopter census of Mexican wolves'],
    [...P.cascades, 'Relocating a wild lynx'],
    ['Sierra Nevada, California', 37.3, -118.8, 'Endangered bighorn sheep'],
    ['Georgia', 30.8, -82.3, 'A massive alligator'],
  ] },
  { clip: 'road-to-recovery', animals: ['koala'], stops: [
    [...P.qld, 'Koalas, and orphaned kangaroo and wallaby joeys'],
    ['Cairns, Queensland', -16.92, 145.77, 'Sea turtles at the Cairns Turtle Rehabilitation Centre'],
  ] },
  { clip: 'back-where-they-belong', animals: ['gray-wolf'], stops: [
    [...P.qld, 'Wallabies back to safe habitats'],
    [...P.pr, 'A young parrot to a new nest'],
    [...P.bc, 'An orphaned fisher released'],
    [...P.nm, 'Mexican wolf pups placed in a wild den'],
  ] },
  { clip: 'eyes-on-the-wild', animals: ['koala'], stops: [
    [...P.cascades, 'Camera traps for wolverines'],
    ['Australia', -25.5, 134.0, 'Drones that watch over koalas'],
    ['Channel Islands, California', 34.0, -119.8, 'Gray whales from the air'],
  ] },
  { clip: 'high-tech-conservation', animals: [], stops: [
    ['Mexico', 26.8, -113.2, 'Tracking individual gray whales'],
    ['Great Barrier Reef, Australia', -18.3, 147.7, 'Heat-resistant coral nurseries'],
  ] },
  { clip: 'graduation-day-for-a-gator', animals: ['american-alligator'], stops: [
    ['Okefenokee Swamp, Georgia', 30.8, -82.3, 'A 12-foot, 600-pound alligator'],
  ] },
  { clip: 'radical-reptiles', animals: [], stops: [
    ['Texas', 31.2, -99.4, 'Texas horned lizards'],
    ['Florida', 29.6, -82.4, 'Eastern indigo snakes'],
  ] },
  { clip: 'three-little-fishers', animals: ['sea-otter'], stops: [
    ['Seattle, Washington', 47.61, -122.33, 'Sea otters up close'],
    [...P.bc, 'Three orphaned fisher kits'],
  ] },
  { clip: 'small-survivors', animals: ['koala'], stops: [
    [...P.qld, 'Rescued koalas and tree kangaroos'],
    ['Brownsville, Texas', 25.9, -97.5, 'Baby spider monkeys'],
  ] },
  { clip: 'protectors-of-the-wild', animals: ['canada-lynx'], stops: [
    ['Colville Reservation, Washington', 48.4, -118.9, 'A lynx released'],
    ['Oregon', 44.0, -120.6, 'Tribal work to protect salmon'],
    ['Wind River, Wyoming', 42.83, -108.73, 'Wild mustangs'],
  ] },
  { clip: 'macropod-mania', animals: [], stops: [
    ['Far North Queensland', -16.6, 145.4, 'Orphaned joeys'],
    ['Atherton Tablelands, Queensland', -17.27, 145.48, 'Pixie the tree kangaroo learns to climb'],
  ] },
];
