// The words and the music of the game come from the film itself: the clip "Marlin Perkins Wrestles an Anaconda"
// ("Giants of Dadanawa", Season 6, Episode 2). public/audio/wrestle-1968.mp3 is that clip's soundtrack, start to end;
// the numbers below are seconds into it. Marlin Perkins and Stan Brock take turns narrating.
// The wording comes from two machine transcripts and has not been checked by ear.

export const TRACK = '/audio/wrestle-1968.mp3';

// name: [from, to, [[seconds after "from", words on screen], …]]
export const LINES = {
  target:      [0.0, 5.75, [[0, 'Our first target is the head.'], [3.05, 'The bite of an anaconda is very painful.']]],
  gothim:      [7.4, 10.95, [[0, 'Got him! But I’ll have to hold on tight.']]],
  teeth:       [11.02, 16.0, [[0, 'He has over a hundred teeth, and if he bites you, you’ll never pull free.']]],
  ledge:       [26.9, 30.75, [[0, 'He keeps pulling us off a ledge into deep water.']]],
  alone:       [32.1, 35.9, [[0, 'One of us alone wouldn’t stand a chance against this snake.']]],
  solid:       [40.0, 42.95, [[0, 'Its coils are searching for something solid.']]],
  advantage:   [43.85, 48.5, [[0, 'He’s got a tremendous advantage in the water, maneuvering with ease.']]],
  avoid:       [49.8, 52.9, [[0, 'We can’t move fast enough to avoid him.']]],
  danger:      [53.08, 57.2, [[0, 'The greatest danger now is in drowning or suffocation.']]],
  wraps:       [58.65, 63.3, [[0, 'When he wraps his coils around you, he can completely cut off your breathing.']]],
  strength:    [76.0, 79.3, [[0, 'His great strength seems multiplied in water.']]],
  fighter:     [85.95, 90.8, [[0, 'What a tremendously effective fighter he is, always on the offensive.']]],
  gotmarlin:   [95.9, 97.7, [[0.3, 'He’s got Marlin!']]],
  pressure:    [117.5, 120.75, [[0, 'The anaconda exerts fantastic pressure,']]],
  balance:     [123.85, 126.95, [[0, 'and its weight keeps you constantly off balance.']]],
  pull:        [131.2, 136.2, [[0, 'I’ve got to pull the coils off, and I’ll need Stan’s help.']]],
  shallows:    [153.1, 157.9, [[0, 'We’ve worked him away from the deep water.'], [2.95, 'Now to get the coils off.']]],
  crush:       [158.35, 165.2, [[0, 'He doesn’t crush bone, but he’ll keep squeezing'], [3.3, 'till breath and circulation are completely gone.']]],
  tremendous:  [165.65, 168.45, [[0, 'That pressure is tremendous.']]],
  nonetoosoon: [178.4, 184.2, [[0, 'None too soon. Those coils were tiring Marlin,'], [3.7, 'and neither of us have much fight left.']]],
  bagnow:      [185.15, 189.75, [[0, 'But I think the snake’s tiring too.'], [2.85, 'Maybe we can bag him now.']]],
  blood:       [192.6, 195.7, [[0, 'First blood drawn, and on my own knife.']]],
  enormous:    [199.05, 203.7, [[0, 'This snake is enormous.'], [2.1, 'He must weigh over 200 pounds.']]],
  wind:        [205.05, 208.5, [[0, 'We’d better get him in before he catches his second wind.']]],
  headin:      [213.9, 217.5, [[0, 'Now to put the head in, and avoid those teeth.']]],
  gotit:       [223.7, 229.5, [[0, 'We’ve got him: the most feared of all the Dadanawa giants,'], [4.5, 'the anacondas.']]],
};

// Stretches of the film with music and splashing but nobody talking: they run underneath, one per act, and loop.
export const BEDS = {
  catch:  [16.3, 26.7],
  deep:   [63.5, 75.2],
  coils:  [100.9, 116.4],
  haul:   [139.0, 152.9],
  bag:    [168.7, 178.2],
};
