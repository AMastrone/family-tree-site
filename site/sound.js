/* Battle, march and voyage sounds for the timelapse: a few seconds of the owner's own audio files in media/sounds.
   To use a different part of a file, change start / secs. */
const SFX = (() => {
  const CLIPS = {
    march: { src: '../media/sounds/march.mp3', start: 0, secs: 3 },
    battle: { src: '../media/sounds/battle.mp3', start: 0, secs: 4 },
    boat: { src: '../media/sounds/boat.mp3', start: 0, secs: 6 }
  };
  let on = true, players, timer, volume = .7;
  const stop = () => { clearTimeout(timer); if (players) Object.values(players).forEach(a => a.pause()); };
  const load = () => {
    players ||= Object.fromEntries(Object.entries(CLIPS).map(([k, c]) => { const a = new Audio(c.src); a.preload = 'auto'; return [k, a]; }));
  };
  return {
    unlock: () => { if (on) load(); },
    // one sound at a time: a battle cuts off the march that led to it
    play: (name, secs) => {
      const c = CLIPS[name];
      if (!on || !c) return;
      load(); stop();
      const a = players[name];
      a.currentTime = c.start; a.loop = true; a.volume = volume;
      a.play().catch(() => {});
      timer = setTimeout(stop, (secs || c.secs) * 1000);
    },
    stop,
    toggle: () => { on = !on; if (!on) stop(); else load(); return on; },
    get on() { return on; },
    get volume() { return volume; },
    set volume(v) { volume = v; if (players) Object.values(players).forEach(a => { a.volume = v; }); }
  };
})();
