// ৫টা জায়গা, প্রতিটায় ২০ লেভেল। একটা লেভেল = একটা লাইন।
// goal: কয়টা ডিম, time: সেকেন্ড, gap: [শুরুতে, শেষে] কত সেকেন্ড পরপর ডিম, hens: মুরগি,
// roll: চালে গড়ানোর গতি, gold/bad/hatch: ডিমের ভাগ, wind: বাতাস, crow/cat: কত সেকেন্ড পরপর আসে
const Levels = (() => {
  const L = (tone, goal, time, gap, hens, roll, x, tip) => ({ tone, goal, time, gap, hens, roll, gold: 0, bad: 0, hatch: 0, wind: 0, crow: 0, cat: 0, ...x, tip });
  const list = [
    L('day', 10, 45, [2.5, 2.1], 2, .85, {}, 'Catch the eggs in your basket before they land'),
    L('day', 14, 50, [2.3, 1.9], 2, .9, { gold: .06 }, 'One golden egg is worth 5'),
    L('day', 18, 55, [2.1, 1.7], 3, .95, { gold: .05 }, 'Nails knock rolling eggs off course'),
    L('day', 22, 60, [1.95, 1.6], 3, 1, { gold: .05, bad: .1 }, 'Green eggs are rotten and cost you 3. Let them drop'),
    L('noon', 18, 50, [1.95, 1.6], 3, 1.25, { gold: .05 }, 'Hot tin in the sun makes eggs roll faster'),
    L('noon', 22, 55, [1.85, 1.5], 3, 1.3, { gold: .05, hatch: .07 }, 'Catch a hatching egg and the chick will save one for you'),
    L('noon', 24, 55, [1.8, 1.45], 3, 1.35, { gold: .05, bad: .1, crow: 15 }, 'Crows steal eggs. Shoo them and they drop the egg'),
    L('noon', 28, 60, [1.7, 1.4], 4, 1.4, { gold: .05, bad: .1, hatch: .05, crow: 13 }, 'Four hens at once'),
    L('rain', 22, 55, [1.85, 1.5], 3, 1.15, { gold: .05, slip: 1 }, 'The yard is slippery, so stopping takes longer'),
    L('rain', 38, 70, [1.6, 1.25], 5, 1.2, { gold: .06, bad: .1, hatch: .05, slip: 1, boss: 1 }, 'Big challenge! Every hen lays at once'),
    L('rain', 26, 58, [1.7, 1.4], 4, 1.2, { gold: .05, slip: 1, cat: 14 }, 'Bumping into a cat slows you down. Shoo it away'),
    L('rain', 30, 62, [1.6, 1.35], 4, 1.25, { gold: .05, bad: .1, hatch: .05, slip: 1, cat: 14, crow: 17 }, 'The crow and the cat both turn up now'),
    L('storm', 30, 60, [1.6, 1.3], 4, 1.15, { gold: .06, wind: .5 }, 'Wind pushes falling eggs sideways'),
    L('storm', 30, 60, [1.6, 1.3], 4, 1.2, { gold: .06, bad: .1, wind: .65 }, 'Watch the leaves. Eggs drift the same way'),
    L('storm', 32, 62, [1.55, 1.25], 4, 1.25, { gold: .06, hatch: .06, wind: .75, crow: 15 }, 'Even a storm won’t stop the crow'),
    L('storm', 34, 64, [1.5, 1.2], 4, 1.3, { gold: .06, bad: .1, hatch: .05, wind: .85, cat: 15 }, 'Gusty wind! Get into position early'),
    L('night', 26, 58, [1.7, 1.4], 4, 1.1, { gold: .06 }, 'Eggs are hard to see outside the lantern light'),
    L('night', 30, 60, [1.6, 1.3], 4, 1.2, { gold: .06, bad: .1, cat: 14 }, 'Cat eyes glow in the dark'),
    L('night', 34, 64, [1.5, 1.2], 4, 1.3, { gold: .06, bad: .1, hatch: .05, crow: 15 }, 'The light has drawn the crow too'),
    L('night', 54, 80, [1.4, 1.05], 5, 1.35, { gold: .07, bad: .1, hatch: .06, wind: .35, crow: 17, cat: 19, boss: 1 }, 'Final village challenge! Night, wind, crow and cat together')
  ];
  // নতুন জায়গা: প্রতি ৪ লেভেলে আবহাওয়া বদলায়। লাইনে আছে [goal, time, gap শুরু, gap শেষ, hens, বাড়তি, tip]
  // van/pigeon: কত সেকেন্ড পরপর আসে, tilt: নৌকা কতটা কাত হয়
  const TONES = ['day', 'noon', 'rain', 'storm', 'night'], ROLL = [1, 1.25, 1.15, 1.2, 1.2];
  const add = (place, rows) => rows.forEach(([goal, time, a, b, hens, x, tip], i) => { const w = Math.floor(i / 4); list.push(L(TONES[w], goal, time, [a, b], hens, ROLL[w] + i % 4 * .03, { place, gold: .05, ...(w === 2 ? { slip: 1 } : {}), ...(i % 10 === 9 ? { boss: 1 } : {}), ...x }, tip)); });
  const B = { bad: .1 }, H = { hatch: .05 }, BH = { ...B, ...H };
  add('haat', [
    [17, 50, 2.1, 1.75, 3, { van: 16 }, 'A market van blocks the way. Getting past it is slow'],
    [19, 52, 2, 1.65, 3, { van: 14 }, 'Hear the bell? The van is coming'],
    [18, 55, 1.9, 1.6, 3, { van: 14, ...B }, 'Cross over before the van stops'],
    [26, 58, 1.8, 1.5, 4, { van: 13, ...H }, 'The market is busy. Four hens now'],
    [20, 52, 1.9, 1.55, 3, { van: 14 }, 'Eggs roll fast in the midday sun'],
    [22, 55, 1.8, 1.5, 4, { van: 13, crow: 17 }, 'Van below, crow above. Watch both'],
    [20, 58, 1.75, 1.45, 4, { van: 13, ...BH }, 'Let the rotten eggs fall on the van’s side'],
    [26, 60, 1.65, 1.38, 4, { van: 12, crow: 15, ...B }, 'Check where the van is before your basket fills up'],
    [23, 56, 1.8, 1.5, 4, { van: 14 }, 'Mud is slippery. Stop before you reach the van'],
    [37, 72, 1.5, 1.2, 5, { van: 13, gold: .06, ...BH }, 'Big challenge! Every hen in the market at once'],
    [27, 58, 1.7, 1.42, 4, { van: 14, cat: 17 }, 'The smell of fish has brought a cat'],
    [24, 62, 1.62, 1.35, 4, { van: 13, cat: 16, ...BH }, 'The van ignores a shoo. The cat doesn’t'],
    [30, 60, 1.65, 1.35, 4, { van: 15, wind: .45 }, 'Wind moves the eggs and the van is in the way'],
    [28, 60, 1.6, 1.32, 4, { van: 14, wind: .55, ...B }, 'Move early to the side the wind blows'],
    [33, 62, 1.55, 1.3, 4, { van: 14, wind: .6, crow: 17, ...H }, 'A crow and a van in the middle of a storm'],
    [31, 64, 1.52, 1.26, 4, { van: 13, wind: .7, ...BH }, 'Fill your basket before the market closes'],
    [27, 58, 1.7, 1.4, 4, { van: 14 }, 'Night market. Listen for the van’s bell'],
    [23, 60, 1.6, 1.32, 4, { van: 14, cat: 17, ...B }, 'In the dark you see the van late'],
    [30, 64, 1.52, 1.26, 4, { van: 13, crow: 17, ...BH }, 'Golden eggs sparkle even in the dark'],
    [51, 80, 1.42, 1.1, 5, { van: 14, gold: .07, wind: .3, crow: 19, cat: 21, ...BH }, 'Final market challenge! Van, crow and cat together']
  ]);
  add('ghat', [
    [18, 50, 2.05, 1.7, 3, { tilt: .5 }, 'Eggs roll to the side the boat tips'],
    [20, 53, 1.95, 1.6, 3, { tilt: .6 }, 'See which way the roof is tipping and stand there'],
    [19, 56, 1.85, 1.55, 3, { tilt: .65, ...B }, 'When the boat rocks back, the eggs curve too'],
    [26, 58, 1.75, 1.45, 4, { tilt: .7, ...H }, 'From the middle you can reach both sides'],
    [21, 53, 1.85, 1.52, 4, { tilt: .65 }, 'Hot tin and a rocking boat together'],
    [23, 56, 1.78, 1.46, 4, { tilt: .7, crow: 16 }, 'The crow fishes for eggs as well'],
    [24, 58, 1.7, 1.42, 4, { tilt: .75, ...BH }, 'At the edge an egg stops curving. Run then'],
    [24, 60, 1.62, 1.35, 4, { tilt: .8, crow: 15, ...B }, 'Bigger waves, bigger rocking'],
    [24, 56, 1.75, 1.45, 4, { tilt: .7 }, 'The wet dock is slippery. Slow down gently'],
    [39, 72, 1.46, 1.18, 5, { tilt: .75, gold: .06, ...BH }, 'Big challenge! Five hens on a full river'],
    [29, 58, 1.66, 1.38, 4, { tilt: .75, cat: 16 }, 'A hungry cat has come to the dock'],
    [24, 62, 1.58, 1.32, 4, { tilt: .8, cat: 16, crow: 18, ...BH }, 'Cat below, crow above, and the boat keeps rocking'],
    [31, 60, 1.6, 1.32, 4, { tilt: .7, wind: .45 }, 'The boat tips one way, the wind blows another'],
    [29, 60, 1.56, 1.3, 4, { tilt: .75, wind: .55, ...B }, 'Rocking above, wind below. Follow the egg’s shadow'],
    [33, 62, 1.52, 1.27, 4, { tilt: .8, wind: .6, crow: 17, ...H }, 'The storm has made the river swell'],
    [31, 64, 1.48, 1.23, 4, { tilt: .9, wind: .65, ...BH }, 'The biggest waves yet. Stay calm'],
    [27, 58, 1.66, 1.36, 4, { tilt: .75 }, 'River at night. Watch the lantern to feel the rocking'],
    [27, 60, 1.56, 1.3, 4, { tilt: .8, cat: 16, ...B }, 'Mind the edge of the dock in the dark'],
    [30, 64, 1.48, 1.22, 4, { tilt: .85, crow: 16, ...BH }, 'Stand near the light to see eggs sooner'],
    [49, 80, 1.38, 1.07, 5, { tilt: .85, gold: .07, wind: .3, crow: 18, cat: 20, ...BH }, 'Final river challenge! Waves, wind, crow and cat']
  ]);
  add('pahar', [
    [19, 52, 2, 1.65, 3, {}, 'Eggs from the top roof land on the lower one and roll again'],
    [20, 55, 1.9, 1.56, 4, {}, 'Eggs bounce left or right off the lower roof'],
    [19, 57, 1.8, 1.5, 4, B, 'Top eggs take longer. Catch the lower ones first'],
    [24, 60, 1.7, 1.42, 4, { ...H, crow: 17 }, 'The hill crow lands on the top roof'],
    [22, 55, 1.8, 1.48, 4, {}, 'Hot tin makes both roofs fast'],
    [26, 57, 1.72, 1.42, 4, { crow: 16 }, 'Keep an eye on both roofs'],
    [25, 60, 1.65, 1.37, 4, BH, 'The two lower hens sit far apart. It’s a long run'],
    [24, 62, 1.58, 1.3, 5, { crow: 15, ...B }, 'Five hens, two roofs'],
    [26, 58, 1.7, 1.42, 4, {}, 'Hill rain makes the yard very slippery'],
    [47, 74, 1.42, 1.14, 5, { gold: .06, ...BH }, 'Big challenge! Eggs rain down from both roofs'],
    [29, 60, 1.62, 1.34, 4, { cat: 16 }, 'A cat was hiding under the house'],
    [30, 63, 1.54, 1.28, 5, { cat: 16, crow: 18, ...BH }, 'Pick your spot while the egg is still up top'],
    [31, 62, 1.56, 1.3, 4, { wind: .5 }, 'With two roofs, the wind hits eggs twice'],
    [29, 62, 1.52, 1.27, 4, { wind: .6, ...B }, 'Eggs can bounce against the wind too'],
    [34, 64, 1.48, 1.24, 5, { wind: .65, crow: 17, ...H }, 'The clouds are low. Read the wind from the leaves'],
    [34, 66, 1.44, 1.2, 5, { wind: .75, ...BH }, 'Mountain storm! Get into position early'],
    [30, 60, 1.62, 1.33, 4, {}, 'At night you can barely see the top roof'],
    [27, 62, 1.52, 1.27, 4, { cat: 16, ...B }, 'Start running before the egg reaches the light'],
    [31, 66, 1.44, 1.19, 5, { crow: 16, ...BH }, 'Two roofs in the dark. Keep your ears open'],
    [58, 82, 1.34, 1.04, 5, { gold: .07, wind: .3, crow: 18, cat: 20, ...BH }, 'Final hill challenge! Two roofs, one basket']
  ]);
  add('chhad', [
    [19, 52, 1.95, 1.6, 3, { pigeon: 13 }, 'Pigeons knock eggs off course. Shoo them away'],
    [22, 55, 1.85, 1.52, 4, { pigeon: 12 }, 'Eggs that hit the water tank bounce back to the roof'],
    [21, 58, 1.76, 1.46, 4, { pigeon: 12, ...B }, 'Stand by the tank to catch the bouncing eggs'],
    [28, 60, 1.66, 1.38, 4, { pigeon: 11, ...H }, 'When a pigeon gets close to an egg, shoo!'],
    [23, 55, 1.75, 1.44, 4, { pigeon: 12 }, 'The roof is baking and eggs race down'],
    [27, 58, 1.68, 1.38, 4, { pigeon: 11, crow: 17 }, 'Crows steal eggs, pigeons knock them'],
    [23, 60, 1.6, 1.33, 4, { pigeon: 11, ...BH }, 'Save your shoo for when you need it'],
    [27, 63, 1.54, 1.27, 5, { pigeon: 10, crow: 16, ...B }, 'The city sky is very busy today'],
    [28, 58, 1.66, 1.38, 4, { pigeon: 12 }, 'On a wet roof it’s hard to stop at full speed'],
    [46, 75, 1.4, 1.12, 5, { pigeon: 12, gold: .06, ...BH }, 'Big challenge! A roof full of hens and pigeons'],
    [30, 60, 1.58, 1.31, 4, { pigeon: 12, cat: 16 }, 'The cat next door has come to visit'],
    [29, 64, 1.5, 1.25, 5, { pigeon: 11, cat: 16, crow: 19, ...BH }, 'Three troublemakers, but one shoo scares them all'],
    [33, 62, 1.54, 1.28, 4, { pigeon: 13, wind: .45 }, 'It’s windier up on the roof'],
    [29, 62, 1.5, 1.25, 4, { pigeon: 12, wind: .55, ...B }, 'When the wind blows right, more eggs hit the tank'],
    [36, 65, 1.46, 1.21, 5, { pigeon: 12, wind: .6, crow: 17, ...H }, 'A kite string has snapped. Here comes the storm!'],
    [34, 67, 1.42, 1.17, 5, { pigeon: 11, wind: .7, ...BH }, 'City storm! Stand firm'],
    [32, 60, 1.58, 1.3, 4, { pigeon: 13 }, 'Power cut! The lantern is all you have'],
    [27, 63, 1.5, 1.24, 5, { pigeon: 12, cat: 17, ...B }, 'Listen for pigeon wings in the dark'],
    [34, 67, 1.42, 1.16, 5, { pigeon: 12, crow: 17, ...BH }, 'Almost there. The top is close'],
    [60, 85, 1.32, 1.02, 5, { pigeon: 13, gold: .07, wind: .3, crow: 19, cat: 21, ...BH }, 'Level 100! Use everything you’ve learned']
  ]);
  // জায়গা: ছবির নাম, নাম, ঝামেলা, রং
  const PLACES = [['', 'Village Yard', 'Nails, a crow and a cat', '#bfe3a8'], ['haat', 'Market', 'A van blocks your way', '#ffd98a'], ['ghat', 'River Dock', 'The roof rocks with the boat', '#a9dff0'], ['pahar', 'Hill House', 'Two roofs to watch', '#b4e0cb'], ['chhad', 'City Rooftop', 'Pigeons and a water tank', '#cdd3f0']], EACH = 20;
  // দলের খেলা: ২ মিনিট, খেলোয়াড় বাড়লে ডিমও বাড়ে। প্রতিবার আবহাওয়া বদলায়
  const TEAM = { 1: [38, 4, 4, 1.8, 1.45, 1], 2: [70, 4, 5, 1.2, .95, 1], 3: [100, 5, 5, .95, .75, 2], 4: [125, 6, 6, .82, .64, 3], 5: [150, 8, 6, .7, .55, 3] };
  const SKY = [['day', { crow: 26 }], ['noon', { roll: 1.25, crow: 22 }], ['rain', { slip: 1, cat: 22 }], ['storm', { wind: .5, crow: 26 }], ['night', { cat: 24, crow: 28 }]];
  const team = (n, round) => { const [goal, lives, hens, a, b, par] = TEAM[n], [tone, x] = SKY[round % 5]; return { ...L(tone, goal, 120, [a, b], hens, 1.05, { gold: .06, bad: .08, hatch: .04, ...x }, ''), lives, par }; };
  const WEATHER = [['Morning', '#bfe9f5'], ['Midday', '#ffe08a'], ['Rain', '#b5cdd8'], ['Storm', '#cdb8dc'], ['Night', '#aeb4e8']];
  return { list, WEATHER, PLACES, EACH, team };
})();
if (typeof module !== 'undefined') module.exports = Levels;
