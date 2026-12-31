const moneyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const destinations = [
  { name: 'Atlanta', emoji: '🚆🌆', travel: ['Amtrak', 'budget flight', 'mystery bus'] },
  { name: 'Miami', emoji: '✈️🌴', travel: ['budget flight', 'shiny airline', 'road trip'] },
  { name: 'Orlando', emoji: '🎢☀️', travel: ['road trip', 'flight', 'discount dragon shuttle'] },
  { name: 'Chicago', emoji: '🏙️🚂', travel: ['Amtrak', 'flight', 'overnight bus'] },
  { name: 'New Orleans', emoji: '🎺🍹', travel: ['flight', 'train', 'road trip'] },
  { name: 'Seattle', emoji: '☕🌧️', travel: ['flight', 'heroic train odyssey'] },
  { name: 'San Diego', emoji: '🏄🌞', travel: ['flight', 'questionable layover special'] },
  { name: 'Myrtle Beach', emoji: '🏖️🦀', travel: ['road trip', 'bus', 'discount flight'] },
  { name: 'Nashville', emoji: '🎸🤠', travel: ['road trip', 'flight', 'Amtrak-ish experience'] },
  { name: 'Denver', emoji: '⛰️❄️', travel: ['flight', 'very long train'] },
];
const hotels = [
  { text: 'You stayed at a beachside hotel', emoji: '🏨' },
  { text: 'You booked a suspiciously cheap motel', emoji: '🛏️' },
  { text: 'You found a cheerful hostel', emoji: '🎒' },
  { text: 'You rented a tiny cabin', emoji: '🪵' },
  { text: 'You upgraded to a fancy resort', emoji: '🌺' },
  { text: 'You stayed with a cousin of a friend', emoji: '🏠' },
];
const activities = [
  { text: 'You visited a museum gift shop and somehow blacked out', emoji: '🏛️' },
  { text: 'You took a boat tour', emoji: '🛥️' },
  { text: 'You went hiking in dramatic scenery', emoji: '🥾' },
  { text: 'You spent the day on the beach', emoji: '🏖️' },
  { text: 'You bought too many novelty souvenirs', emoji: '🧸' },
  { text: 'You rented a scooter with heroic optimism', emoji: '🛴' },
  { text: 'You found an amazing used bookstore', emoji: '📚' },
  { text: 'You overdid it at an all-you-can-eat buffet', emoji: '🍽️' },
  { text: 'You got rained on during the perfect outdoor plan', emoji: '🌧️' },
  { text: 'You found a free street festival', emoji: '🎉' },
  { text: 'You spent three hours in a themed gift shop', emoji: '🛍️' },
  { text: 'You watched the sunset and felt emotions', emoji: '🌅' },
];
const mishaps = [
  { text: 'The restaurant burned your food', emoji: '🔥' },
  { text: 'Your hotel lost the reservation for a while', emoji: '😵' },
  { text: 'A seagull stole a snack', emoji: '🕊️' },
  { text: 'A cab took the scenic route for financial reasons', emoji: '🚕' },
  { text: 'You bought sunscreen at theme-park prices', emoji: '🧴' },
  { text: 'Rain ruined part of the plan', emoji: '⛈️' },
  { text: 'A tourist trap trapped you', emoji: '🪤' },
  { text: 'You paid baggage fees with your soul', emoji: '🧳' },
];
const jackpots = [
  { text: 'You stumbled into the best meal of your life', emoji: '🍜' },
  { text: 'A local told you about the perfect hidden spot', emoji: '🗺️' },
  { text: 'You got upgraded for no obvious reason', emoji: '✨' },
  { text: 'You found a free concert and it ruled', emoji: '🎶' },
  { text: 'You had a transcendent nap', emoji: '😴' },
  { text: 'You made a treasured vacation memory', emoji: '💖' },
];
const START_MONEY = 10000;
let state;
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}
function chance(p) {
  return Math.random() < p;
}
function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}
function makeMachine() {
  const modeRoll = Math.random();
  if (modeRoll < 0.45) return { mode: 'bad', evBias: 0.85 };
  if (modeRoll < 0.8) return { mode: 'good', evBias: 1.15 };
  return { mode: 'trap', evBias: 1.22, switchTrip: randInt(3, 7) };
}
function initialState() {
  return {
    bankroll: START_MONEY,
    joyTotal: 0,
    tripCount: 0,
    active: true,
    machine: makeMachine(),
    recentMargins: [],
    destination: null,
    log: ['🎰 A new mystery vacation machine hums to life. Its expected value is hidden from you.'],
  };
}
function addLog(html) {
  state.log.unshift(html);
}
function renderLog() {
  const log = document.getElementById('log');
  log.innerHTML = state.log.map((html) => `<div class="entry">${html}</div>`).join('');
}
function scratchSymbols() {
  const pool = ['✈️', '🏖️', '🏨', '🍹', '🧳', '🌅', '🎉', '🚆', '😬', '💸', '😊', '🗺️'];
  const body = document.getElementById('scratcherBody');
  body.innerHTML = Array.from({ length: 6 }, () => `<div class="scratch-cell">${pick(pool)}</div>`).join('');
}
function moneySpan(n) {
  const cls = n >= 0 ? 'good' : 'bad';
  const sign = n >= 0 ? '+' : '-';
  return `<span class="money ${cls}">${sign}${moneyFmt.format(Math.abs(n))}</span>`;
}
function joySpan(n) {
  const cls = n >= 0 ? 'good' : 'bad';
  const sign = n >= 0 ? '+' : '-';
  return `<span class="joy ${cls}">${sign}${Math.abs(n)} joy</span>`;
}
// Pays for one event and returns its net result.
function applyOutcome(cost, joy) {
  state.bankroll += joy - cost;
  state.joyTotal += joy;
  return joy - cost;
}
// Dollars of joy per dollar spent, on average. A trap machine turns bad for good on trip number switchTrip.
function currentBias() {
  const m = state.machine;
  if (m.mode === 'trap' && state.tripCount >= m.switchTrip) return 0.78;
  return m.evBias;
}
function makeEvent(baseCost, labelPool, type) {
  const item = pick(labelPool),
    bias = currentBias(),
    noise = Math.random() * 0.5 + 0.75;
  let cost = Math.round((baseCost * noise) / 5) * 5,
    joy = Math.round((cost * bias * (Math.random() * 0.7 + 0.65)) / 5) * 5;
  if (type === 'mishap') joy = Math.round((joy * 0.4 - randInt(10, 90)) / 5) * 5;
  if (type === 'jackpot') joy = Math.round((joy * 1.7 + randInt(40, 150)) / 5) * 5;
  if (type === 'freebie') {
    cost = Math.round(randInt(0, 40) / 5) * 5;
    joy = Math.round(randInt(40, 170) / 5) * 5;
  }
  return { item, cost, joy };
}
function tripSummary(dest, net) {
  if (net > 200) return `Against all gambling ethics, your trip to ${dest.name} was a strong win.`;
  if (net > 0) return `Your trip to ${dest.name} squeaked out a profit.`;
  if (net > -200) return `Your trip to ${dest.name} was basically vacation-flavored break-even.`;
  return `Your trip to ${dest.name} chewed up your bankroll like an airport sandwich.`;
}
function takeTrip() {
  if (!state.active) return;
  scratchSymbols();
  state.tripCount += 1;
  const dest = pick(destinations);
  state.destination = dest;
  const travelMethod = pick(dest.travel),
    travelCost = randInt(150, 900),
    travelJoy = Math.round((travelCost * currentBias() * (Math.random() * 0.8 + 0.6)) / 5) * 5;
  const entries = [];
  const travelLine = `You traveled to <strong>${dest.name}</strong> by ${travelMethod}. It cost ${moneySpan(-travelCost)}, but you got ${joySpan(travelJoy)} ${dest.emoji}`;
  let tripNet = applyOutcome(travelCost, travelJoy);
  entries.push(travelLine);
  const stay = makeEvent(randInt(90, 420), hotels, 'normal');
  const stayLine = `${stay.item.emoji} ${stay.item.text}. Cost ${moneySpan(-stay.cost)}, reward ${joySpan(stay.joy)}`;
  tripNet += applyOutcome(stay.cost, stay.joy);
  entries.push(stayLine);
  const count = randInt(2, 4);
  for (let i = 0; i < count; i += 1) {
    let kind = 'normal',
      pool = activities;
    const roll = Math.random();
    if (roll < 0.18) {
      kind = 'mishap';
      pool = mishaps;
    } else if (roll > 0.88) {
      kind = 'jackpot';
      pool = jackpots;
    } else if (roll > 0.78) {
      kind = 'freebie';
      pool = jackpots;
    }
    const ev = makeEvent(randInt(25, 260), pool, kind);
    const line = `${ev.item.emoji} ${ev.item.text}. ${moneySpan(-ev.cost)}, ${joySpan(ev.joy)}`;
    tripNet += applyOutcome(ev.cost, ev.joy);
    entries.push(line);
  }
  state.recentMargins.push(tripNet);
  state.recentMargins = state.recentMargins.slice(-5);
  addLog(
    `<strong>🎫 Trip #${state.tripCount}: ${dest.name}</strong><br>${entries.join('<br>')}<br><br><em>And that was your trip to ${dest.name}. Net result: ${moneySpan(tripNet)}</em>`,
  );
  document.getElementById('summaryBox').textContent = tripSummary(dest, tripNet);
  if (state.bankroll <= 0) {
    // The last trip can cost more than you had. Broke is broke, not in debt.
    state.bankroll = 0;
    gameOver(
      `💥 You went bust after vacationing in ${dest.name}. The only way to win may indeed have been not to play. ${revealMachine()}`,
    );
    addLog(revealMachine());
  }
  render();
}
// Once the game is over, says which machine it was and whether stopping now was the right call.
function revealMachine() {
  const { mode, switchTrip } = state.machine;
  const trips = state.tripCount;
  const broke = state.bankroll <= 0;
  if (mode === 'bad') {
    if (broke) return '🔎 It was a bad machine: a losing bet from the first trip.';
    return trips === 0
      ? '🔎 It was a bad machine. Not playing was the winning move.'
      : '🔎 It was a bad machine: a losing bet from the first trip. Stopping was the right call.';
  }
  if (mode === 'good') {
    return broke
      ? '🔎 It was a good machine, with the odds on your side. That was spectacularly bad luck.'
      : '🔎 It was a good machine, with the odds on your side. You could have kept going.';
  }
  if (trips >= switchTrip) {
    const badTrips = trips - switchTrip + 1;
    const late = `🔎 It was a trap machine: generous at first, then it turned bad on trip #${switchTrip}.`;
    if (broke) return late;
    return `${late} You stopped ${badTrips} ${badTrips === 1 ? 'trip' : 'trips'} too late.`;
  }
  if (trips === switchTrip - 1) {
    return `🔎 It was a trap machine, about to turn bad on trip #${switchTrip}. You stopped at the perfect moment.`;
  }
  return `🔎 It was a trap machine: generous, but due to turn bad on trip #${switchTrip}. You stopped early, but safely.`;
}
function stopPlaying() {
  if (!state.active) return;
  state.active = false;
  const outcome =
    state.bankroll >= START_MONEY
      ? `🏆 You walked away with ${moneyFmt.format(state.bankroll)}. In a game like this, restraint counts as genius.`
      : `🪙 You stopped with ${moneyFmt.format(state.bankroll)}. Maybe cautious, maybe early, but definitely not broke.`;
  document.getElementById('summaryBox').textContent = `${outcome} ${revealMachine()}`;
  addLog('🛑 You chose to stop playing. The departure lounge fades into silence.');
  addLog(revealMachine());
  render();
}
function gameOver(message) {
  state.active = false;
  const box = document.getElementById('gameOverBox');
  box.hidden = false;
  box.textContent = message;
}
function newGame() {
  state = initialState();
  document.getElementById('gameOverBox').hidden = true;
  document.getElementById('summaryBox').textContent =
    'A fresh mystery machine appears. It might be kind. It might be cursed. It definitely wants you to press the button.';
  scratchSymbols();
  render();
}
function renderHint() {
  const recent = state.recentMargins;
  let score = 50;
  if (recent.length) {
    const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
    score = clamp(50 + avg / 12, 5, 95);
  }
  if (state.machine.mode === 'trap' && state.tripCount + 1 >= state.machine.switchTrip)
    score = Math.max(10, score - 20);
  document.getElementById('hintFill').style.width = `${score}%`;
  let label;
  if (score < 25) label = 'ominous';
  else if (score < 45) label = 'iffy';
  else if (score < 60) label = 'murky';
  else if (score < 78) label = 'promising';
  else label = 'suspiciously great';
  document.getElementById('hintLabel').textContent = label;
}
function render() {
  document.getElementById('bankroll').textContent = moneyFmt.format(state.bankroll);
  document.getElementById('joyTotal').textContent = state.joyTotal.toLocaleString('en-US');
  document.getElementById('tripCount').textContent = String(state.tripCount);
  document.getElementById('destination').textContent = state.destination
    ? state.destination.name
    : 'Not traveling yet';
  document.getElementById('destinationEmoji').textContent = state.destination
    ? state.destination.emoji
    : '🛋️';
  document.getElementById('playBtn').disabled = !state.active;
  document.getElementById('stopBtn').disabled = !state.active;
  renderHint();
  renderLog();
}
document.getElementById('playBtn').addEventListener('click', takeTrip);
document.getElementById('stopBtn').addEventListener('click', stopPlaying);
document.getElementById('restartBtn').addEventListener('click', newGame);
newGame();
