const asset = (path) => window.bundle?.[path] || 'assets/' + path
let track = new Audio(asset('grove.mp3')),
  speaker = new Audio(),
  ac,
  noise,
  started = false
track.loop = true
function volume() {
  track.volume = profile.music ? (speaker.paused ? 0.34 : 0.11) : 0
  speaker.volume = profile.voice ? 0.88 : 0
}
speaker.onended = volume
function unlock() {
  if (!ac) {
    ac = new AudioContext()
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate)
    let a = noise.getChannelData(0)
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
  }
  if (ac.state === 'suspended') ac.resume()
  if (track.paused && profile.music) track.play().catch(() => {})
  volume()
  if (!started) {
    started = true
    say('start')
  }
}
function say(line, force = false) {
  if (!profile.voice || !ac || (!force && !speaker.paused)) return
  speaker.src = asset('voice/' + line + '.mp3')
  speaker
    .play()
    .then(volume)
    .catch(() => {})
}
function note(f, h, d, v, type = 'sine', delay = 0) {
  if (!ac || !profile.sound) return
  let t = ac.currentTime + delay,
    g = ac.createGain(),
    o
  if (type === 'noise') {
    o = ac.createBufferSource()
    o.buffer = noise
    o.loop = true
    let b = ac.createBiquadFilter()
    b.type = 'lowpass'
    b.frequency.setValueAtTime(f, t)
    b.frequency.exponentialRampToValueAtTime(h, t + d)
    o.connect(b)
    b.connect(g)
  } else {
    o = ac.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(f, t)
    o.frequency.exponentialRampToValueAtTime(h, t + d)
    o.connect(g)
  }
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(v, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  g.connect(ac.destination)
  o.start(t)
  o.stop(t + d + 0.05)
}
function play(k) {
  if (k === 'tap') {
    note(480, 210, 0.12, 0.13, 'triangle')
    note(3500, 500, 0.07, 0.12, 'noise')
    return
  }
  if (k === 'hit' || k === 'boom') {
    let x = k === 'hit' ? 0.4 : 1
    note(165, 33, 0.65 * x, 0.22)
    note(2900, 80, 0.82 * x, 0.26, 'noise')
    return
  }
  if (k === 'swirl') {
    note(580, 50, 0.75, 0.13)
    note(370, 3100, 0.55, 0.1, 'noise')
    return
  }
  if (k === 'lose') {
    ;[392, 370, 330, 246].forEach((n, i) => note(n, n * 0.99, 1, 0.19, 'triangle', i * 0.2))
    return
  }
  const chords = {
    win: [392, 494, 587, 784, 988, 1175, 1568],
    up: [523, 659, 784, 1047],
    build: [330, 494, 659],
    power: [262, 330, 392, 523, 659, 784, 1047],
    crystal: [880, 1320, 1760],
  }
  ;(chords[k] || chords.up).forEach((n, i) => {
    note(n, n, 1, 0.108, 'triangle', i * 0.085)
    note(n * 2, n * 2, 0.46, 0.032, 'sine', i * 0.085)
  })
  if (k === 'build') note(1600, 60, 0.51, 0.23, 'noise')
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    track.pause()
    speaker.pause()
  } else if (started) unlock()
})
