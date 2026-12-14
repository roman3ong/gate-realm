'use strict'
const $ = (id) => document.getElementById(id),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  seq = (n) => Array.from({ length: n }, (_, i) => i)
const names = ['传送门', '时光门', '黑洞门', '召唤门', '镇狱门', '进化门']
const colors = ['#209fff', '#ffb229', '#b54aff', '#ff5827', '#eb2834', '#64db23']
const how = [
  '把范围内的敌人送回上游，造成空间伤害。每只敌人每回合只传送一次。',
  '令范围内的敌人停步并受伤。可切换加速，让最近的非时光门多发动一次。',
  '把周围敌人吸到门前，造成范围伤害。吞噬残血小怪，每吞噬一只伤害提升 5%。',
  '每回合召唤幼龙，每条拦住一名敌人。驻场 4 回合，交战中延至战斗结束。',
  '拦住经过的敌人并反击。每层门抵挡一次，下一回合恢复。魔王会撞碎两层。',
  '让附近幼龙进化，同时以翡翠能量攻击敌军。每条龙可在每扇门进化一次。',
]
const branches = [
  ['轮回|额外回送 4 格', '撕裂|空间伤害翻倍', '镜像|命中后召唤幼龙'],
  ['逆流|敌人回退 3 格', '超频|加速额外触发一次', '永冻|冻结数量翻倍'],
  ['引力|作用范围增加 3 格', '深渊|吞噬线升至 45%', '坍缩|黑洞伤害增加 70%'],
  ['虫群|多召唤 2 只', '精英|幼龙伤害翻倍', '龙神|直接召唤飞龙'],
  ['坚守|额外抵挡 4 次', '天罚|反击伤害翻倍', '镇守|拦截后召唤飞龙'],
  ['神化|直接进化至龙王', '繁衍|进化时复制一只', '混沌|伤害随机变为 2～4 倍'],
]
const tiers = ['普通', '优秀', '稀有', '史诗', '传说', '神话', '永恒'],
  shardCosts = [5, 15, 30, 60, 120, 240]
const skills = [
  '先手|初始战场免费获得一阶镇狱门',
  '蓄能|每回合额外恢复 1 点行动力',
  '共鸣|万门齐开初始充能 35%',
  '坚城|城堡生命上限 +5',
  '驭龙|每扇召唤门首次出兵翻倍',
  '神匠|觉醒仅消耗 2 点行动力',
]
const gifts = [
  '灵泉|立即获得 3 点行动力',
  '双生|召唤门多生产一只幼龙',
  '雷霆|所有门伤害提升 30%',
  '修复|城堡恢复 6 点生命',
  '星辉|万门齐开充能 50%',
  '龙魂|所有龙伤害提升 40%',
]
const fusions = {
  '02': '虚空吞天门',
  13: '无限军团门',
  35: '创世之门',
  24: '地狱镇压门',
  14: '永恒天门',
  25: '吞噬进化门',
  '01': '轮回之门',
  34: '万神之门',
}
const regions = ['翠影森林', '落日林谷', '幽夜密林', '霜华古道', '绯月禁地', '万界王庭']
const filters = [
  '',
  'sepia(.45) saturate(1.35) hue-rotate(-22deg)',
  'hue-rotate(60deg) brightness(.72)',
  'saturate(.65) hue-rotate(110deg)',
  'hue-rotate(-80deg) brightness(.85)',
  'sepia(.45) hue-rotate(-45deg) saturate(1.4)',
]
const titles = [
  '初临林地',
  '急行小队',
  '铁甲来袭',
  '潮水围城',
  '巨兽前锋',
  '疾风突袭',
  '重甲军团',
  '无尽潮汐',
  '决战前夜',
  '领主之怒',
]
const unitNames = ['哥布林', '重甲兽人', '赤焰魔王', '蓝角幼龙', '苍翼飞龙', '辉光龙王']
const art = (type, i) => asset(type + i + '.webp'),
  pic = (i, type = 'loot') => '<img draggable="false" alt="" src="' + art(type, i) + '">'
const fresh = () => ({
  gold: 200,
  gem: 5,
  stars: {},
  lv: Array(6).fill(1),
  tier: Array(6).fill(0),
  tree: Array(6).fill(0),
  used: Array(6).fill(0),
  tal: [],
  breed: 0,
  seen: [true, false, false],
  sound: true,
  music: true,
  voice: true,
  speed: 1,
})
let stored
try {
  stored = JSON.parse(localStorage.getItem('gateRealm.1'))
} catch {}
let profile = stored?.profile || fresh(),
  s = stored?.battle
let chosen = -1,
  selected = -1,
  mode = '',
  scene = '',
  busy = false,
  paused = false,
  clock = 0,
  particles = [],
  fallen = [],
  currentTab = 0,
  fid = 0,
  chapter = 0,
  toastTimer,
  bannerTimer,
  dragStart,
  dragged = false
const sumStars = () => Object.values(profile.stars).reduce((a, b) => a + b, 0)
const has = (i) => profile.tal.includes(i),
  totalStars = () => sumStars() - profile.tal.length * 3
const path = [
  [148, 396],
  [222, 417],
  [284, 449],
  [320, 493],
  [347, 541],
  [378, 587],
  [424, 625],
  [478, 649],
  [540, 659],
  [603, 655],
  [660, 637],
  [710, 610],
  [752, 574],
  [788, 526],
  [821, 474],
  [857, 417],
  [894, 367],
  [934, 321],
  [982, 285],
  [1038, 256],
  [1100, 241],
  [1161, 239],
  [1220, 255],
  [1270, 289],
  [1314, 340],
  [1352, 397],
  [1390, 444],
  [1442, 481],
  [1502, 501],
  [1567, 505],
  [1624, 473],
]
const sites = [
  [453, 365, 3],
  [232, 639, 4.5],
  [554, 534, 8],
  [759, 332, 15],
  [864, 677, 12],
  [1023, 476, 17],
  [1153, 140, 21],
  [1196, 392, 22],
  [1412, 245, 25],
  [1440, 610, 28],
]
const at = (d, off = 0) => {
  d = clamp(d, 0, 29.999)
  let j = Math.floor(d),
    p = path[j],
    q = path[j + 1],
    x = q[0] - p[0],
    y = q[1] - p[1],
    l = Math.hypot(x, y)
  return [p[0] + x * (d - j) - (off * y) / l, p[1] + y * (d - j) + (off * x) / l]
}
const cost = (i) => profile.lv[i] * 15 + 35
const multiplier = (i) => (1 + (profile.lv[i] - 1) * 0.035) * (1 + profile.tier[i] * 0.13)
const maxlevel = () => Math.min(60, 1 + Math.max(0, ...Object.keys(profile.stars).map(Number)))
function save() {
  try {
    localStorage.setItem('gateRealm.1', JSON.stringify({ profile, battle: s }))
  } catch {
    toast('无法写入本地存档，请检查浏览器权限')
  }
}
function toast(msg) {
  $('toast').innerHTML = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('toast').innerHTML = ''), 2000)
}
function banner(msg) {
  $('banner').innerText = msg
  clearTimeout(bannerTimer)
  bannerTimer = setTimeout(() => ($('banner').innerText = ''), 1350)
}
function btn(act, label, cls = 'gold', off = false) {
  return (
    '<button class="' +
    cls +
    '" data-act="' +
    act +
    '" ' +
    (off ? 'disabled' : '') +
    '>' +
    label +
    '</button>'
  )
}
const closeBtn = () => btn('close', '×', 'close')
function box(title, content, wide = false, lock = false) {
  $('modal').innerHTML =
    '<section role="dialog" class="box ' +
    (wide ? 'wide' : '') +
    '">' +
    (lock ? '' : closeBtn()) +
    '<h1>' +
    title +
    '</h1>' +
    content +
    '</section>'
  paused = true
}
function hide() {
  scene = ''
  $('modal').innerHTML = ''
  paused = false
}
function clear() {
  chosen = -1
  selected = -1
  mode = ''
  $('panel').innerHTML = ''
  paint()
}
function gate(t) {
  return { t, r: 1, used: 0, k: 0 }
}
function waveSpec(r) {
  let lvl = ((s.level - 1) % 10) + 1,
    boss = r === 8,
    armor = r >= 3 || lvl === 3 || lvl === 7
  let count = 4 + Math.floor(r * 0.75) + (lvl % 4 === 0 ? 2 : 0) + Math.floor(s.level / 15)
  return [
    ...(boss ? [2] : []),
    ...(s.level > 10 && r === 5 && s.level % 5 === 0 ? [2] : []),
    ...seq(count).map((i) => (armor && i % (lvl === 3 || lvl === 7 ? 2 : 4) === 0 ? 1 : 0)),
  ]
}
// 前线裂隙在上一回合标出，给玩家留出布阵时间。
function flank(r) {
  if (s.level < 4 || r < 3 || r > 8) return 0
  const ch = Math.floor((s.level - 1) / 10)
  if (![3, 6, 8].includes(r) && !(ch > 1 && r === 4) && !(ch > 3 && r === 7)) return 0
  return [12, 16, 21, 8, 19, 23][(s.level + 2 * r + ch) % Math.min(3 + ch, 6)]
}
function incoming() {
  let lvl = s.level,
    types = waveSpec(s.round),
    ambush = flank(s.round)
  types.forEach((u, j) => {
    let hp = Math.round(
      [24, 53, 205][u] *
        (1 + (lvl - 1) * 0.09 + (s.round - 1) * 0.062) *
        (u === 2 && lvl % 5 === 0 ? 1.45 : 1),
    )
    let rear = ambush && j >= types.length - 2 - Math.floor(lvl / 14)
    if (rear) {
      if (lvl >= 20 && j === types.length - 1) u = 1
      hp = Math.round(hp * (1 + lvl * 0.007))
    }
    let d = rear ? ambush - (types.length - 1 - j) * 0.78 : Math.max(0, 4 - j * 0.99)
    s.foes.push({ u, hp, max: hp, d, off: (((j * 2) % 3) - 1) * 23, id: ++s.id })
    if (rear) emit(at(d), '#d659ff', j === types.length - 1 ? '伏兵！' : '')
  })
}
function start(level) {
  let max = has(3) ? 25 : 20
  s = {
    level,
    round: 1,
    hp: max,
    max,
    ap: 6,
    charge: has(2) ? 35 : 0,
    id: 0,
    foes: [],
    allies: [],
    gates: Array(10).fill(null),
    kills: 0,
    gift: Array(6).fill(0),
  }
  if (has(0)) s.gates[9] = gate(4)
  incoming()
  particles = []
  fallen = []
  hide()
  clear()
  save()
}
function paint() {
  let area = Math.floor((s.level - 1) / 10)
  $('map').style.filter = filters[area]
  $('location').innerHTML =
    regions[area] + '<strong>' + (area + 1) + '-' + (((s.level - 1) % 10) + 1) + '</strong>'
  $('life').style.width = (100 * s.hp) / s.max + '%'
  $('hp').innerText = s.hp + ' / ' + s.max
  $('round').innerHTML = '第 <em>' + s.round + '</em> / ' + Math.max(8, s.round) + ' 回合'
  $('pips').innerHTML = seq(8)
    .map((i) => '<i class="' + (i < s.round ? 'on' : '') + '"></i>')
    .join('')
  $('phase').innerText = s.result ? '已结算' : busy ? '交战阶段' : s.round > 8 ? '清剿残敌' : '布阵阶段'
  $('money').innerText = profile.gold.toLocaleString('en-US')
  $('speed').innerText = profile.speed + '×'
  $('red').hidden =
    !profile.lv.some(
      (v, i) => (v < 100 && profile.gold >= cost(i)) || profile.gem >= shardCosts[profile.tier[i]],
    ) && totalStars() < 3
  $('hand').innerHTML = names
    .map((n, i) =>
      btn(
        'card' + i,
        pic(i, 'portals') +
          '<span class="label">' +
          n +
          '</span><div class="cost"><i class="bolt"></i>2</div>',
        'card ' + (chosen === i && mode === 'build' ? 'selected' : ''),
        busy,
      ),
    )
    .join('')
  document.querySelectorAll('.card').forEach((el, i) => el.style.setProperty('--tint', colors[i]))
  $('points').innerText = s.ap + '/6'
  $('energy').innerHTML = seq(6)
    .map((i) => '<i class="' + (i < s.ap ? 'lit' : '') + '"></i>')
    .join('')
  $('end').disabled = busy
  $('end').querySelector('span').innerText = busy ? '交战中' : '结束回合'
  $('ulttxt').innerText = s.charge >= 100 ? '万门齐开' : s.power ? '已激活' : s.charge + '%'
  $('ultimate').style.setProperty('--v', s.charge + '%')
  $('ultimate').className = s.charge >= 100 ? 'ready' : ''
  $('pads').innerHTML = sites
    .map(([x, y], i) => {
      let g = s.gates[i],
        fit = mode === 'fuse' ? canFuse(selected, i) : mode && !g
      return (
        '<button data-act="site' +
        i +
        '" aria-label="' +
        (g ? names[g.t] : '建造位') +
        ' ' +
        (i + 1) +
        '" class="site ' +
        (fit ? 'armed ' : '') +
        (selected === i ? 'pick' : '') +
        '" style="left:' +
        x / 18.17 +
        '%;top:' +
        y / 8.66 +
        '%">' +
        (g
          ? '<img draggable="false" style="scale:' +
            (1 + (g.r - 1) * 0.075) +
            ';filter:drop-shadow(0 5px 2px #24122288) drop-shadow(0 0 ' +
            (g.r * 3 + profile.tier[g.t]) +
            'px ' +
            colors[g.t] +
            ')" src="' +
            art('portals', g.t) +
            '">' +
            (g.extra ? '<img style="width:54%;left:63%" src="' + art('portals', g.extra.t) + '">' : '') +
            '<b class="rank">' +
            (g.extra ? '✦ ' : '') +
            '★'.repeat(g.r) +
            '</b>'
          : '<img draggable="false" class="pad" src="' + asset('pad.svg') + '">') +
        '</button>'
      )
    })
    .join('')
  $('hint').innerHTML = busy
    ? ''
    : mode === 'build'
      ? '<b>' + names[chosen] + '</b>　' + how[chosen]
      : mode === 'move'
        ? '选择新的空位 · 消耗 1 行动力'
        : mode === 'fuse'
          ? '选择发光的三星门进行融合'
          : selected >= 0
            ? ''
            : flank(s.round + 1)
              ? '<b>裂隙预警</b>　下一波将有伏兵从紫色标记处出现'
              : s.round === 1 && !s.gates.filter(Boolean).length
                ? '选择下方的门，点击 <b>＋</b> 建造防线'
                : s.round === 1 && s.ap >= 2
                  ? '点击已建造的门可升星，或继续布阵'
                  : s.ap < 2
                    ? '布阵完毕，点击 <b>结束回合</b> 迎战'
                    : s.round >= 8
                      ? '消灭全部敌人，守住城堡！'
                      : '本回合敌军 ' + s.foes.length + '　·　累计消灭 ' + s.kills
}

const sheet = Array.from({ length: 6 }, (_, i) => {
  let im = new Image()
  im.src = art('unit', i)
  return im
})
const ctx = $('field').getContext('2d'),
  fx = $('fx').getContext('2d')
function circ(c, x, y, r, color, w = 0) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  if (w) {
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill()
  }
}
function beam(c, x, y, X, Y, color, w) {
  c.strokeStyle = color
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(X, Y)
  c.lineWidth = w
  c.stroke()
}
function emit(pos, color, label = '', to = null, n = 14) {
  particles.push({ pos, color, label, to, n, start: clock })
}
function move(unit, d, dur = 480) {
  delete unit.slot
  unit.from = unit.d
  unit.d = clamp(d, 0, 30)
  unit.t = clock
  unit.dur = dur
}
function pos(u) {
  const progress = u.t == null ? 1 : clamp((clock - u.t) / u.dur, 0, 1)
  const [x, y] = at(progress === 1 ? u.d : u.from + (u.d - u.from) * progress, u.off)
  if (!u.slot) return [x, y]
  return [x + u.slot[0] * progress, y + u.slot[1] * progress]
}

// Stagger close duels across the road without changing simulation distances.
function arrangeDuels(pairs) {
  const groups = []
  for (const [u, a] of pairs) {
    if (u.slot && a.slot) continue
    const middle = (u.d + a.d) / 2
    let group = groups.find((g) => Math.abs(g.middle - middle) < 1.75)
    if (!group) {
      group = { middle, units: [] }
      groups.push(group)
    }
    group.units.push([u, a])
  }
  for (const { units } of groups) {
    units.forEach(([u, a], idx) => {
      const [cx, cy] = at((u.d + a.d) / 2)
      const row = units.length === 1 ? 0 : idx % 2 === 0 ? -1 : 1
      const spread = Math.ceil(idx / 2) * 12
      const gap = u.u === 2 ? 62 : 45
      for (const unit of [u, a]) {
        const [x, y] = at(unit.d, unit.off)
        unit.slot = [cx + (unit === u ? -gap : gap) - x - spread, cy + row * 34 - y]
      }
    })
  }
}
const unitHeights = [63, 81, 130, 57, 75, 98]
let lastTime = 0
function render(time) {
  let delta = Math.min(75, time - lastTime)
  lastTime = time
  if (!paused) clock += delta * (busy ? profile.speed : 1)
  let t = clock / 1000,
    c = ctx
  c.clearRect(0, 0, 1817, 866)
  fx.clearRect(0, 0, 1817, 866)
  for (let i = 0; i < 54; i++) {
    let x = (i * 357.23 + t * 11) % 1817,
      y = 32 + ((i * 163.41) % 710) + 21 * Math.sin(i + t)
    circ(fx, x, y, 2.4 + Math.sin(t + i), 'rgba(255,250,146,' + (0.45 + 0.4 * Math.sin(t * 2 + i)) + ')')
  }
  for (let i = 0; i < 12; i++) {
    let a = t * 2 + i * 0.53
    circ(c, 140 + (28 + 12 * Math.sin(i)) * Math.cos(a), 341 + Math.sin(a) * 45, 2.6, '#ffd8ffbb')
  }
  if (!busy) {
    for (let j = 5; j < 30; j += 4) {
      let [x, y] = at(j),
        [X, Y] = at(j + 0.1)
      c.save()
      c.translate(x, y)
      c.rotate(Math.atan2(Y - y, X - x))
      c.globalAlpha = 0.72 + 0.17 * Math.sin(t * 3 - j)
      c.lineJoin = 'round'
      c.lineCap = 'round'
      for (let b of [0, 10]) {
        c.beginPath()
        c.moveTo(b - 11, -10)
        c.lineTo(b - 2, 0)
        c.lineTo(b - 11, 10)
        c.strokeStyle = '#bf742e'
        c.lineWidth = 8
        c.stroke()
        c.strokeStyle = '#fff2a2'
        c.lineWidth = 5
        c.stroke()
      }
      c.restore()
    }
    let fd = flank(s.round + 1)
    if (fd) {
      let [x, y] = at(fd)
      c.save()
      c.translate(x, y)
      c.strokeStyle = '#8d2351'
      c.lineWidth = 7
      c.fillStyle = '#ff73d247'
      c.beginPath()
      c.ellipse(0, 0, 46 + Math.sin(t * 4) * 3, 26, 0, 0, 7)
      c.fill()
      c.stroke()
      c.strokeStyle = '#ffd7fc'
      c.lineWidth = 2
      c.stroke()
      c.fillStyle = '#fff1ec'
      c.strokeStyle = '#680e35'
      c.font = '900 21px Realm,sans-serif'
      c.textAlign = 'center'
      c.lineWidth = 6
      c.strokeText('伏兵', 0, 7)
      c.fillText('伏兵', 0, 7)
      c.restore()
    }
    if (selected >= 0) {
      let [x, y, d] = sites[selected],
        g = s.gates[selected],
        r = g ? range(g) : 3
      let [a, b] = at(d)
      c.setLineDash([9, 9])
      beam(c, x, y, a, b, '#fffbbb', 5)
      c.setLineDash([])
      c.beginPath()
      for (let z = Math.max(0, d - r); z <= Math.min(30, d + r); z += 0.1) c.lineTo(...at(z))
      c.strokeStyle = '#fff5989a'
      c.lineWidth = 42
      c.lineCap = 'round'
      c.stroke()
    }
  }
  let all = s.foes
    .concat(s.allies)
    .filter((u) => u.hp > 0)
    .map((u) => [u, ...pos(u)])
    .sort((a, b) => a[2] - b[2])
  let buckets = {}
  for (let [u, x, y] of all) {
    let key = Math.round(x / 82) + '-' + Math.round(y / 70) + '-' + (u.u >= 3)
    let z = buckets[key] || 0
    buckets[key] = z + 1
    if (!u.slot && z > 0) {
      x += ((z % 5) - 1.8) * 21
      y -= (z % 3) * 11 + Math.floor(z / 5) * 14
    }
    let im = sheet[u.u]
    if (!im.naturalWidth) continue
    let h = unitHeights[u.u],
      w = (h * im.naturalWidth) / im.naturalHeight
    if (s.allies.length > 12 && u.u > 2) {
      h *= 0.77
      w *= 0.77
    }
    let bounce = Math.sin(t * (busy ? 15 : 3) + u.id * 1.31)
    c.beginPath()
    c.ellipse(x, y, w * 0.4, h * 0.125, 0, 0, Math.PI * 2)
    c.fillStyle = '#40211366'
    c.fill()
    y -= h + 4 + Math.abs(bounce) * (busy ? 10 : 3) + (u.u > 2 ? 8 : 0)
    const windup = u.swing == null ? 1 : clamp((clock - u.swing) / 320, 0, 1)
    const knock = u.flash == null ? 1 : clamp((clock - u.flash) / 205, 0, 1)
    const direction = u.u < 3 ? 1 : -1
    x += direction * (15 * Math.sin(windup * Math.PI) - 12 * Math.sin(knock * Math.PI))
    y -= Math.sin(windup * Math.PI) * 7
    if (knock < 0.55) c.filter = 'brightness(2)'
    c.drawImage(im, x - w / 2, y, w, h)
    c.filter = 'none'
    let l = w * 0.64
    c.fillStyle = '#321b17'
    c.beginPath()
    c.roundRect(x - l / 2 - 2, y - 11, l + 4, 10, 4)
    c.fill()
    c.fillStyle = u.u > 2 ? '#5bffb6' : u.stop ? '#7dfaff' : '#ff5444'
    c.fillRect(x - l / 2, y - 9, (l * u.hp) / u.max, 5)
  }
  // Show a small gold cross between active opponents, including during planning.
  for (const u of s.foes) {
    if (!u.opponent || u.hp <= 0 || (u.t != null && clock - u.t < u.dur)) continue
    const a = s.allies.find((a) => a.id === u.opponent && a.hp > 0)
    if (!a) continue
    const [x, y] = pos(u),
      [X, Y] = pos(a)
    const cx = (x + X) / 2,
      cy = (y + Y) / 2 - 41
    circ(fx, cx, cy, 15, '#48211ecc')
    for (const sign of [-1, 1]) {
      beam(fx, cx - 8, cy - 8 * sign, cx + 8, cy + 8 * sign, '#ffda70', 5)
      beam(fx, cx - 8, cy - 8 * sign, cx + 8, cy + 8 * sign, '#fff9db', 2)
    }
  }
  fallen = fallen.filter((e) => clock - e.start < 380)
  for (const e of fallen) {
    const im = sheet[e.unit]
    if (!im.naturalWidth) continue
    const progress = (clock - e.start) / 380,
      side = e.unit < 3 ? -1 : 1
    const h = unitHeights[e.unit],
      w = (h * im.naturalWidth) / im.naturalHeight
    c.save()
    c.globalAlpha = 1 - progress
    c.translate(e.point[0] + side * progress * 30, e.point[1] - h * 0.5 - Math.sin(progress * Math.PI) * 24)
    c.rotate(side * progress * 1.45)
    c.drawImage(im, -w / 2, -h / 2, w, h)
    c.restore()
  }
  for (let e of particles) {
    let a = Math.min(1, (clock - e.start) / 880),
      [x, y] = e.pos,
      c = fx
    c.save()
    c.globalAlpha = 1 - a
    c.shadowColor = e.color
    c.shadowBlur = 9
    if (e.to && a < 0.48) {
      let [X, Y] = e.to
      beam(c, x, y, X, Y, e.color, 16 * (1 - a * 2))
      beam(c, x, y, X, Y, '#fffada', 5 * (1 - a * 2))
      x = X
      y = Y
    } else if (e.to) [x, y] = e.to
    circ(c, x, y, 12 + a * 92, e.color, 8 * (1 - a))
    circ(c, x, y, 5 + a * 65, '#fff8be', 3 * (1 - a))
    for (let k = 0; k < e.n; k++) {
      let b = k * 2.4 + a,
        r = Math.sqrt(a) * (36 + ((k * 81) % 112))
      circ(c, x + Math.cos(b) * r, y + Math.sin(b) * r + 60 * a * a, 7 * (1 - a), k % 2 ? e.color : '#fff9bf')
    }
    if (e.label) {
      c.shadowBlur = 1
      c.font = '900 32px Realm,sans-serif'
      c.textAlign = 'center'
      c.strokeStyle = '#30191f'
      c.lineWidth = 6
      c.strokeText(e.label, x, y - 59 - a * 76)
      c.fillStyle = '#fff4b2'
      c.fillText(e.label, x, y - 59 - a * 76)
    }
    c.restore()
  }
  particles = particles.filter((p) => clock - p.start < 880)
  requestAnimationFrame(render)
}
const wait = (ms) =>
  new Promise((resolve) => {
    const until = clock + ms
    function tick() {
      if (clock >= until && !paused) resolve()
      else requestAnimationFrame(tick)
    }
    tick()
  })
const branch = (g, v) => g.r >= 3 && profile.tree[g.t] === v
const range = (g) => [2.8, 3, 3.3, 0, 0, 3.5][g.t] + (g.t === 2 && branch(g, 0) ? 3 : 0) + (g.r - 1) * 0.46
function charge(n) {
  s.charge = Math.min(100, s.charge + n)
}
function hurt(u, dmg) {
  if (u.hp <= 0) return
  u.hp -= Math.round(dmg)
  u.flash = clock
  if (u.hp <= 0) {
    if (u.u < 3) {
      s.kills++
      charge(2)
    }
    fallen.push({ unit: u.u, point: pos(u), start: clock })
    emit(pos(u), u.u < 3 ? '#ff9929' : '#79dcff', '', null, 8)
  }
}
function spawn(d, stage = 3, mult = 1) {
  if (s.allies.length >= 36) return
  let hp = [18, 38, 85][stage - 3],
    u = { u: stage, d, off: ((s.id % 4) - 1.5) * 16, id: ++s.id, hp, max: hp, mult, visited: [] }
  profile.seen[stage - 3] = true
  s.allies.push(u)
  return u
}
const living = () => s.foes.filter((u) => u.hp > 0)
const gates = () =>
  s.gates.flatMap((g, i) =>
    g
      ? g.extra
        ? [
            [g, i],
            [g.extra, i],
          ]
        : [[g, i]]
      : [],
  )
function fire(g, i) {
  let [x, y, d] = sites[i],
    src = [x, y - 35],
    t = g.t,
    r = g.r,
    c = colors[t],
    fusion = s.gates[i].pair
  let power =
    multiplier(t) * (1 + s.gift[2] * 0.3) * (r === 4 ? 2.8 : 1 + 0.48 * (r - 1)) * (fusion ? 1.4 : 1)
  let targets = living()
    .filter((u) => Math.abs(u.d - d) <= range(g))
    .sort((a, b) => b.d - a.d)
  let cap = Math.round((r * 2 + 2) * Math.sqrt(multiplier(t))),
    hit = false
  if (t === 3) {
    let count = (2 + Math.floor(r / 2) + s.gift[1] + (branch(g, 0) ? 2 : 0)) * (has(4) && !g.used ? 2 : 1)
    if (fusion === '13') count *= 2
    for (let j = 0; j < count; j++)
      spawn(
        d - j * 0.28 < 0 ? 0 : d - j * 0.28,
        fusion === '35' ? 5 : branch(g, 2) ? 4 : 3,
        power * (branch(g, 1) ? 2 : 1),
      )
    hit = true
    emit(src, c, '召唤 ×' + count, at(d))
  } else if (t === 4) {
    g.blocks = (g.blocks || 0) + [1, 3, 5, 10][r - 1] + (branch(g, 0) ? 4 : 0) + (fusion === '14' ? 2 : 0)
    g.damage = power * (branch(g, 1) ? 2 : 1)
  } else if (t === 1 && g.fast) {
    let list = gates()
      .filter(([q]) => q.t !== 1)
      .sort((a, b) => Math.abs(sites[a[1]][2] - d) - Math.abs(sites[b[1]][2] - d))
    if (list.length) {
      let [q, j] = list[0]
      emit(src, c, '加速', sites[j])
      for (let z = 0; z < (branch(g, 1) ? 2 : 1); z++) fire(q, j)
      hit = true
    }
  } else {
    if (t === 5) {
      let changed = false
      for (let a of [...s.allies]) {
        if (Math.abs(a.d - d) > range(g) + 1 || a.visited.includes(i) || a.u >= 5) continue
        a.visited.push(i)
        a.u = branch(g, 0) ? 5 : a.u + 1
        a.hp = a.max = a.u === 5 ? 85 : 38
        a.mult *= Math.sqrt(multiplier(t))
        if (branch(g, 1)) {
          let twin = spawn(a.d, a.u, a.mult)
          if (twin) twin.visited = [...a.visited]
        }
        profile.seen[a.u - 3] = true
        changed = hit = true
        emit(pos(a), c, '进化！')
      }
      if (changed) {
        play('crystal')
        say('evolve')
      }
    }
    if (t === 0) targets = targets.filter((u) => !u.sent)
    if (t === 0 || t === 1) targets = targets.slice(0, cap * (t === 1 && branch(g, 2) ? 2 : 1))
    for (let u of targets) {
      let start = pos(u),
        boss = u.u === 2
      let damage = power * [11, 12, 19, 0, 0, 16][t]
      if (t === 0) {
        u.sent = true
        move(u, u.d - (boss ? 1 : 4 + (branch(g, 0) ? 4 : 0)), 180)
        if (branch(g, 1)) damage *= 2
        if (branch(g, 2) && u === targets[0]) spawn(d)
        if (fusion === '01') damage += u.max - u.hp
        emit(start, '#4dcaff', '', at(u.d), 18)
      }
      if (t === 1) {
        if (!boss || s.round % 2 === 0) u.stop = true
        if (branch(g, 0) && !boss) move(u, u.d - 3, 270)
      }
      if (t === 2) {
        if (!boss) move(u, d, 300)
        damage *= (1 + 0.05 * g.k) * (branch(g, 2) ? 1.7 : 1)
        if (fusion === '02') damage *= 1.6
        if (!boss && (u.hp - damage) / u.max <= (branch(g, 1) ? 0.45 : 0.2)) {
          damage = u.hp
          g.k++
          if (fusion === '25') spawn(d, 4)
        }
      }
      if (t === 5 && branch(g, 2)) damage *= 2 + Math.floor(Math.random() * 3)
      hit = true
      hurt(u, damage)
      if (targets.indexOf(u) < 4)
        emit(
          src,
          c,
          targets[0] === u ? (t === 0 ? '回送' : u.stop ? '冻结' : '−' + Math.round(damage)) : '',
          start,
          7,
        )
    }
  }
  if (hit) {
    const tile = document.querySelector('[data-act="site' + i + '"] img')
    if (tile)
      tile.animate(
        [
          { filter: 'brightness(1)' },
          { filter: 'brightness(1.65) drop-shadow(0 0 15px ' + c + ')' },
          { filter: 'brightness(1)' },
        ],
        { duration: 570 / profile.speed },
      )
    g.used++
    profile.used[t]++
    charge(2)
    play(t === 2 || t === 0 ? 'swirl' : t === 3 ? 'build' : 'hit')
  }
  return hit
}
// Units travel along the same path in opposite directions. Process contacts in
// time order so a dragon in front of a wall never consumes that wall's charge.
function march() {
  const foes = living()
  const dragons = s.allies.filter((a) => a.hp > 0)
  const walls = gates().filter(([g]) => g.t === 4)
  const events = [],
    stopped = new Set(),
    pairs = []
  const speed = (u) =>
    u.stop ? 0 : u.u === 2 ? 3 : u.u === 1 ? 4 : [2, 6].includes(((s.level - 1) % 10) + 1) ? 6 : 5
  const bind = (u, a) => {
    u.opponent = a.id
    pairs.push([u, a])
    stopped.add(a)
    stopped.add(u)
  }
  // Existing duels have priority over reinforcements. Forced displacement
  // breaks a lock. The opponent id also survives a save/reload.
  for (const u of foes) {
    const a = dragons.find((a) => a.id === u.opponent)
    delete u.opponent
    if (a && !stopped.has(a) && u.t == null && a.d >= u.d && a.d - u.d <= 1.6) bind(u, a)
  }
  for (const unit of [...foes, ...dragons]) {
    if (!stopped.has(unit)) delete unit.slot
  }
  for (const u of foes) {
    if (stopped.has(u)) continue
    const v = speed(u)
    for (const [g, i] of walls) {
      const gap = sites[i][2] - u.d
      if (v && gap >= 0 && gap <= v) events.push({ t: gap / v, u, g, i })
    }
    for (const a of dragons) {
      if (stopped.has(a) || a.d < u.d) continue
      const reach = u.u === 2 ? 1.55 : 1.08
      const t = Math.max(0, (a.d - u.d - reach) / (v + 4))
      if (t <= 1) events.push({ t, u, a })
    }
  }
  events.sort((a, b) => a.t - b.t || b.u.d - a.u.d)
  let clash = false
  for (const { t, u, a, g, i } of events) {
    if (stopped.has(u)) continue
    if (a) {
      if (stopped.has(a)) continue
      bind(u, a)
      move(u, u.d + speed(u) * t, Math.max(1, 920 * t))
      move(a, a.d - 4 * t, Math.max(1, 920 * t))
    } else if (g.blocks > 0) {
      const d = sites[i][2],
        pair = s.gates[i].pair
      stopped.add(u)
      move(u, Math.max(u.d, d - 0.2), Math.max(1, 920 * t))
      g.blocks -= u.u === 2 ? 2 : 1
      g.used++
      profile.used[4]++
      charge(2)
      clash = true
      if (branch(g, 2) || pair === '34') spawn(d, 4)
      u.wallDmg = 32 * g.damage * (pair === '24' ? 1.5 : 1)
    }
  }
  for (const u of foes) if (!stopped.has(u)) move(u, u.d + speed(u), 920)
  for (const a of dragons) if (!stopped.has(a)) move(a, a.d - 4, 920)
  arrangeDuels(pairs)
  return { pairs, clash }
}

async function melee(pairs) {
  // Exchange simultaneous blows. A free dragon may assist a nearby duel
  // with its breath without tying down an additional enemy.
  const paired = new Set(pairs.map(([, a]) => a))
  for (let n = 0; n < 2; n++) {
    const strikes = pairs.filter(([u, a]) => u.hp > 0 && a.hp > 0)
    if (!strikes.length) break
    const attacks = [...strikes]
    for (const a of s.allies) {
      if (paired.has(a) || a.hp <= 0) continue
      const opponent = strikes.find(([u]) => Math.abs(a.d - u.d) < 3.75 + a.u - 3)
      if (opponent) attacks.push([opponent[0], a])
    }
    for (const [u, a] of strikes) {
      a.swing = clock
      if (!u.stop) u.swing = clock
    }
    await wait(160)
    for (const [u, a] of attacks) {
      let dmg = [12, 26, 49][a.u - 3] * a.mult * (1 + s.gift[5] * 0.4)
      if (profile.breed === 1) {
        u.frost = true
        dmg *= 0.9
      }
      if (profile.breed === 2 && u.u > 0) dmg *= 1.5
      hurt(u, dmg)
      if (a.u === 5 || (profile.breed === 0 && a.u === 4))
        for (const v of living()) if (v !== u && Math.abs(v.d - u.d) < 1.45) hurt(v, dmg * 0.4)
      if (!paired.has(a)) emit(pos(a), ['#60caff', '#a9fdff', '#87ff77'][profile.breed], '', pos(u), 4)
    }
    for (const [u, a] of strikes) {
      if (!u.stop) hurt(a, [7, 13, 25][u.u])
      const [x, y] = pos(u),
        [X, Y] = pos(a)
      emit([(x + X) / 2, (y + Y) / 2 - 32], '#ffb347', '', null, 8)
    }
    play('hit')
    await wait(360)
  }
  const held = new Set()
  for (const [u, a] of pairs) {
    delete u.swing
    delete a.swing
    if (a.hp > 0 && u.hp > 0 && !u.frost) held.add(a)
    else {
      delete u.opponent
      delete a.slot
      delete u.slot
    }
  }
  // Expiry cannot release an opponent in the middle of a duel.
  for (const a of s.allies) a.age = (a.age || 0) + 1
  s.allies = s.allies.filter((a) => a.hp > 0 && (a.age < 4 || held.has(a)))
}

async function fight() {
  if (busy || s.result) return
  busy = true
  clear()
  if (s.round === 1) say('go')
  if (s.power) {
    banner('万 门 齐 开')
    say('power', true)
    play('power')
    await wait(900)
  }
  for (let u of s.foes) {
    u.stop = !!s.power
    u.sent = false
  }
  if (s.power) for (let [g, i] of gates()) emit(sites[i], colors[g.t], '觉醒', null, 42)
  for (let [g] of gates()) if (g.t === 4) g.blocks = 0
  // 先出兵，随后进化、控制和空间结算
  for (let t of [3, 5, 4, 1, 2, 0]) {
    let fired = false
    for (let [g, i] of gates())
      if (g.t === t) {
        for (let z = 0; z < (s.power ? 2 : 1); z++) if (fire(g, i)) fired = true
      }
    if (fired) await wait(475)
  }
  await wait(250)
  const { pairs, clash } = march()
  await wait(930)
  if (clash) play('boom')
  for (let u of living())
    if (u.wallDmg) {
      hurt(u, u.wallDmg)
      emit(pos(u), '#ff9259', '拦截')
      delete u.wallDmg
    }
  // 穿越进化区的龙在抵达后也能变身
  for (let [g, i] of gates())
    if (g.t === 5) {
      const d = sites[i][2]
      for (let a of [...s.allies])
        if (a.from >= d && a.d <= d && !a.visited.includes(i) && a.u < 5) {
          a.u = branch(g, 0) ? 5 : a.u + 1
          a.visited.push(i)
          a.hp = a.max = a.u === 5 ? 85 : 38
          profile.seen[a.u - 3] = true
          emit(pos(a), colors[5], '进化')
        }
    }
  await melee(pairs)
  // 城堡弩光可清理漏网的残敌
  for (let i = 0; i < 2; i++) {
    let u = living()
      .filter((u) => u.d >= 23)
      .sort((a, b) => b.d - a.d)[0]
    if (!u) break
    hurt(u, 14 + Math.floor(s.level / 3))
    emit([1645, 385], '#fff95e', '', pos(u))
    play('hit')
    await wait(220)
  }
  let loss = 0
  for (let u of living()) {
    if (u.d >= 30) {
      loss += [2, 4, 8][u.u]
      move(u, 26, 450)
    }
    if (u.frost) {
      move(u, u.d - 1, 330)
      delete u.frost
    }
    delete u.stop
  }
  if (loss) {
    s.hp = Math.max(0, s.hp - loss)
    emit([1610, 435], '#fa3', '−' + loss, null, 48)
    play('boom')
    say('attack')
    paint()
    await wait(620)
  }
  s.power = false
  s.foes = living()
  charge(9)
  const engaged = new Set(s.foes.map((u) => u.opponent).filter(Boolean))
  for (let u of [...s.allies, ...s.foes]) {
    if (!u.opponent && !engaged.has(u.id)) delete u.slot
    delete u.t
    delete u.flash
    delete u.from
  }
  await wait(450)
  busy = false
  if (!s.hp || (s.round >= 8 && !s.foes.length)) {
    finish(s.hp > 0)
    return
  }
  let prev = s.round
  s.round++
  if (s.round <= 8) incoming()
  if (s.round === 8) {
    say(s.level % 2 ? 'boss' : 'last', true)
    banner('魔王来袭')
  } else if (flank(s.round) && !s.options) banner('裂隙伏兵')

  s.ap = Math.min(6, s.ap + 3 + (has(1) ? 1 : 0))
  if (prev % 2 === 0 && prev <= 6) {
    const eligible = seq(6).filter(
      (i) => (i !== 3 || s.hp < s.max) && (i !== 4 || s.charge < 100) && (i !== 0 || s.ap < 6),
    )
    s.options = []
    while (s.options.length < 3)
      s.options.push(eligible.splice(Math.floor(Math.random() * eligible.length), 1)[0])
  }
  paint()
  save()
  if (s.options) choice()
}
function finish(win) {
  let stars = win ? 1 + (s.hp > s.max / 2) + (s.hp === s.max) : 0
  let gold = win ? 100 + 20 * stars + Math.floor(s.level / 4) * 5 : 0,
    gem = win ? (s.level % 5 === 0 ? 15 : 5) : 0
  profile.gold += gold
  profile.gem += gem
  if (win) profile.stars[s.level] = Math.max(profile.stars[s.level] || 0, stars)
  s.result = { stars, gold, gem }
  save()
  paint()
  say(win ? 'win' : 'lose', true)
  play(win ? 'win' : 'lose')
  results()
}
function results() {
  let { stars, gold, gem } = s.result
  scene = 'results'
  box(
    stars ? (s.level === 60 ? '万界凯旋' : '守城胜利') : '城堡失守',
    '<div class="star">' +
      ('★'.repeat(stars) + '☆'.repeat(3 - stars)) +
      '</div><p>第 ' +
      s.level +
      ' 关　·　消灭 ' +
      s.kills +
      ' 名敌军　·　城堡 ' +
      s.hp +
      '/' +
      s.max +
      '</p>' +
      (stars
        ? '<div class="reward"><span>' +
          pic(4) +
          ' +' +
          gold +
          '</span><span>' +
          pic(5) +
          ' +' +
          gem +
          '</span></div>'
        : '<p>试试在前段用黑洞聚怪，后段召唤幼龙。</p>') +
      '<div class="row">' +
      btn('map', '关卡', 'soft') +
      btn('restart', '重试', 'teal') +
      btn('forge', '养成', 'teal') +
      (stars && s.level < 60 ? btn('next', '下一关') : '') +
      '</div>',
    false,
    true,
  )
}
function choice() {
  scene = 'choice'
  say('choice')
  box(
    '选择本局赐福',
    '<p>强化持续至本关结束</p><div class="grid">' +
      s.options
        .map((i) => {
          let [n, d] = gifts[i].split('|')
          return btn('gift' + i, pic([1, 3, 2, 4, 0, 5][i], 'portals') + n + '<p>' + d + '</p>', 'tile')
        })
        .join('') +
      '</div>',
    true,
    true,
  )
}
function upgradeCost(g) {
  return g.r === 3 && !has(5) ? 3 : 2
}
function canFuse(a, b) {
  let g = s.gates[a],
    h = s.gates[b]
  return g && h && g.r >= 3 && h.r >= 3 && !g.extra && !h.extra && !!fusions[[g.t, h.t].sort().join('')]
}
function stats(g) {
  const r = g.r,
    m = multiplier(g.t),
    v = (r === 4 ? 2.8 : 1 + 0.48 * (r - 1)) * m * (1 + 0.3 * s.gift[2]) * (g.extra ? 1.4 : 1)
  const c = Math.round((2 + r * 2) * Math.sqrt(m))
  return [
    '回送 ' + c + ' 只 · 伤害 ' + Math.round(v * (branch(g, 1) ? 22 : 11)),
    g.fast ? '加速最近的门' : '冻结 ' + c * (branch(g, 2) ? 2 : 1) + ' 只 · 伤害 ' + Math.round(12 * v),
    '伤害 ' + Math.round(19 * v * (1 + g.k * 0.05) * (branch(g, 2) ? 1.7 : 1)) + ' · 已吞噬 ' + g.k + ' 只',
    '召唤 ' +
      (2 + Math.floor(r / 2) + s.gift[1] + (branch(g, 0) ? 2 : 0)) +
      ' 只 · 强度 ' +
      Math.round(v * 100) +
      '%',
    '格挡 ' +
      ([1, 3, 5, 10][r - 1] + (branch(g, 0) ? 4 : 0)) +
      ' 次 · 反击 ' +
      Math.round(v * 32 * (branch(g, 1) ? 2 : 1)),
    '伤害 ' + Math.round(v * 16) + ' · 进化 ' + (branch(g, 0) ? 2 : 1) + ' 阶',
  ][g.t]
}
function inspect(i) {
  selected = i
  mode = ''
  chosen = -1
  paint()
  let g = s.gates[i],
    [x, y] = sites[i],
    p = $('panel')
  p.style.left = clamp((x / 1817) * 1600 + (x > 1190 ? -482 : 71), 10, 1160) + 'px'
  p.style.top = clamp((y / 866) * 790 - 172, 130, 325) + 'px'
  let t = g?.t
  p.innerHTML =
    closeBtn() +
    (g
      ? '<h2>' +
        (fusions[g.pair] || names[t]) +
        ' ' +
        '★'.repeat(g.r) +
        '</h2><p>' +
        how[t] +
        (g.extra ? how[g.extra.t] : '') +
        '</p><span class="sm">' +
        stats(g) +
        '</span><span class="yellow">' +
        (g.r >= 3 ? branches[t][profile.tree[t]].split('|')[0] + '　' : '') +
        (g.r === 4 ? '已觉醒' : '升星提升强度' + (g.r === 2 ? '，激活分支' : '')) +
        '</span><div class="row">' +
        (g.r < 4 ? btn('raise', (g.r === 3 ? '觉醒' : '升星') + ' ⚡' + upgradeCost(g)) : '') +
        btn('move', '移动 1', 'teal') +
        btn('sell', '拆除', 'soft') +
        '</div><div class="row">' +
        (t === 1 ? btn('fast', g.fast ? '切为冻结' : '切为加速', 'teal') : '') +
        (g.r >= 3 && !g.extra ? btn('fuse', '融合 ⚡3', 'teal') : '') +
        '</div>'
      : '<h2>在这里建造</h2><p>点击下方任意门卡，消耗 2 点行动力。</p>')
  p.style.top = Math.min(parseInt(p.style.top), 695 - p.offsetHeight) + 'px'
}
function spend(n) {
  if (s.ap < n) {
    toast('行动力不足，下回合恢复')
    return false
  }
  s.ap -= n
  return true
}
function place(i) {
  let g = s.gates[i],
    old = s.gates[selected]
  if (mode === 'fuse') {
    if (!canFuse(selected, i)) {
      toast('请选择可融合的另一扇三星门')
      return
    }
    if (!spend(3)) return
    old.extra = g
    old.pair = [old.t, g.t].sort().join('')
    s.gates[i] = null
    banner(fusions[old.pair])
    say('fuse', true)
    play('power')
    emit(sites[selected], '#ffde55', '融合！', null, 64)
  } else if (mode === 'move' && !g) {
    if (!spend(1)) return
    s.gates[i] = old
    s.gates[selected] = null
    play('build')
  } else if (mode === 'build' && !g) {
    if (!spend(2)) {
      clear()
      return
    }
    s.gates[i] = gate(chosen)
    emit(sites[i], colors[chosen], names[chosen])
    play('build')
    say('p' + chosen)
  } else {
    inspect(i)
    return
  }
  save()
  clear()
}
function forge() {
  scene = 'forge'
  const i = fid,
    p = profile,
    t = p.tier[i],
    lv = p.lv[i]
  let content = ''
  if (currentTab === 0) {
    content =
      '<div class="forge"><div class="list">' +
      names
        .map((n, j) =>
          btn(
            'focus' + j,
            pic(j, 'portals') + '<span>' + n + ' Lv.' + p.lv[j] + '</span>',
            'tile ' + (i === j ? 'active' : ''),
          ),
        )
        .join('') +
      '</div><div class="tile detail"><div class="flex"><h2>' +
      names[i] +
      ' Lv.' +
      lv +
      '</h2><b style="color:#ffdb85">' +
      tiers[t] +
      ' · 强度 ' +
      Math.round(multiplier(i) * 100) +
      '%</b></div><p>' +
      how[i] +
      '</p><div class="flex">' +
      btn(
        'level',
        lv === 100 ? '等级已满' : '升级 · ' + cost(i) + ' 金币',
        'gold',
        lv === 100 || p.gold < cost(i),
      ) +
      btn(
        'tier',
        t === 6 ? '永恒品质' : '升品 · ' + shardCosts[t] + ' 碎片',
        'teal',
        t === 6 || p.gem < shardCosts[t],
      ) +
      '</div><p class="sm">每级基础强度 +3.5%　·　每次升品基础倍率 +13%</p><h2>进阶路线 <small>战场三星激活</small></h2><div class="grid" style="margin-top:14px">' +
      branches[i]
        .map((line, j) => {
          let [n, d] = line.split('|'),
            lock = j > 0 && t < j + 1
          return btn(
            'branch' + j,
            n + '<span>' + d + '</span>' + (lock ? '<small>' + tiers[j + 1] + '解锁</small>' : ''),
            'tile ' + (p.tree[i] === j ? 'active' : ''),
            lock,
          )
        })
        .join('') +
      '</div><p class="sm">累计发动 ' +
      p.used[i] +
      ' 次　·　' +
      (p.used[i] >= 100 ? '精通勋章 ★' : '距精通还需 ' + (100 - p.used[i]) + ' 次') +
      '</p></div></div>'
  } else if (currentTab === 1) {
    content =
      '<p>每项消耗 3 星 · 立即生效，开局类天赋从下关生效</p><div class="grid">' +
      skills
        .map((skill, j) => {
          let [n, d] = skill.split('|')
          return btn(
            'tal' + j,
            n + '<p>' + d + '</p><span>' + (has(j) ? '★ 已点亮' : '消耗 3 ★') + '</span>',
            'tile ' + (has(j) ? 'active' : ''),
            !has(j) && totalStars() < 3,
          )
        })
        .join('') +
      '</div><div class="row">' +
      btn('reset', '免费重置', 'teal') +
      '</div>'
  } else if (currentTab === 2) {
    content =
      '<p>召唤幼龙后，让它们途经进化门。每发现一种新形态，解锁一种可选龙息。</p><div class="grid">' +
      ['火焰 · 飞龙造成范围伤害', '寒冰 · 命中后回退一格', '剧毒 · 对重甲和魔王增伤 50%']
        .map((line, j) =>
          btn(
            'breed' + j,
            pic(j + 3, 'unit') +
              unitNames[j + 3] +
              '<p>' +
              line +
              '</p><span>' +
              (!p.seen[j] ? '进化后解锁' : p.breed === j ? '已装备' : '装备龙息') +
              '</span>',
            'tile ' + (p.breed === j ? 'active' : ''),
            !p.seen[j],
          ),
        )
        .join('') +
      '</div>'
  } else {
    content =
      '<p>点选任一三星门，花费 3 点行动力融合另一扇三星门。保留双门能力并增强 40%。</p><div class="grid">' +
      Object.entries(fusions)
        .map(
          ([pair, n]) =>
            '<div class="tile">' + n + '<p>' + names[pair[0]] + ' ＋ ' + names[pair[1]] + '</p></div>',
        )
        .join('') +
      '</div>'
  }
  box(
    '万门之主 · 养成',
    '<div class="flex"><b>' +
      pic(4) +
      p.gold +
      ' 金币</b><b>' +
      pic(5) +
      p.gem +
      ' 碎片</b><b class="yellow">★ ' +
      totalStars() +
      ' 星可用</b></div><div class="tabs">' +
      ['门的升级', '门主天赋', '巨龙图鉴', '融合配方']
        .map((n, j) => btn('tab' + j, n, j === currentTab ? 'active' : ''))
        .join('') +
      '</div>' +
      content,
    true,
  )
}
function world() {
  scene = 'map'
  let l = chapter * 10 + 1
  box(
    '万门之主 · 关卡',
    '<div class="flex">' +
      btn('prev', '‹ 上一章', 'soft', chapter === 0) +
      '<h2>第 ' +
      (chapter + 1) +
      ' 章　' +
      regions[chapter] +
      '</h2>' +
      btn('more', '下一章 ›', 'soft', chapter === 5) +
      '</div><div class="grid levels">' +
      titles
        .map((n, j) =>
          btn(
            'stage' + (l + j),
            l +
              j +
              '<span>' +
              n +
              '</span><b>' +
              (l + j > maxlevel()
                ? '未解锁'
                : '★'.repeat(profile.stars[l + j] || 0) + '☆'.repeat(3 - (profile.stars[l + j] || 0))) +
              '</b>',
            'tile ' + (s.level === l + j ? 'active' : ''),
            l + j > maxlevel(),
          ),
        )
        .join('') +
      '</div><p>每关 8 波 · 消灭所有敌人获胜<br>通关 1 星　生命过半 2 星　满血 3 星</p>',
    true,
  )
}
function pauseGame() {
  scene = 'pause'
  box(
    '战斗暂停',
    ['music', 'voice', 'sound']
      .map(
        (k, i) =>
          '<div class="strip flex">' +
          ['背景音乐', '中文配音', '战斗音效'][i] +
          btn(k, profile[k] ? '开启' : '关闭', profile[k] ? 'teal' : 'soft') +
          '</div>',
      )
      .join('') +
      '<div class="row">' +
      btn('retry', '重新开始', 'soft', busy) +
      btn('full', '全屏', 'teal', !document.fullscreenEnabled) +
      btn('close', '继续游戏') +
      '</div><p class="sm">万门之主　·　进度自动保存在本机浏览器</p>',
  )
}
function showHelp() {
  scene = 'help'
  box(
    '守城指南',
    '<div style="text-align:left"><p><b class="yellow">布阵</b>　选门再点 ＋，或拖门到空位。点击门可升星、移动或拆除。行动力每回合恢复 3 点，最多保留 6 点。</p><p><b class="yellow">战斗</b>　每条龙拦住一名敌人，每回合交手两次。双方存活就原地续战，胜者下回合继续前进。未被拦住的敌人照常推进。消灭八波敌军获胜。</p><p><b class="yellow">推荐组合</b>　入口放黑洞门，路中放进化门，在进化门下游放召唤门。幼龙逆向前进，穿门变强。</p><p><b class="yellow">成长</b>　养成界面可永久升级，战场升星只在本局有效。门升至三星后可融合。左下方蓄满后点击「万门齐开」，敌人停步、所有门发动两次。</p></div><div class="row">' +
      btn('close', '知道了') +
      '</div>',
  )
}
function waves() {
  scene = 'waves'
  box(
    '敌军情报',
    '<div class="grid">' +
      [0, 1, 2]
        .map(
          (i) =>
            '<div class="tile">' +
            pic(i, 'unit') +
            unitNames[i] +
            '<p>攻城 −' +
            [2, 4, 8][i] +
            ' 生命</p></div>',
        )
        .join('') +
      '</div><p>本回合剩余 ' +
      s.foes.length +
      ' 名敌军　·　已消灭 ' +
      s.kills +
      ' 名</p><p>' +
      (s.round < 8
        ? '下一波　' +
          waveSpec(s.round + 1).reduce(
            (a, v, i, arr) =>
              arr.indexOf(v) === i ? a + unitNames[v] + ' × ' + arr.filter((x) => x === v).length + '　' : a,
            '',
          )
        : '最终波　·　消灭残敌') +
      '</p><div class="row">' +
      btn('close', '返回战场') +
      '</div>',
    true,
  )
}
function dismiss() {
  if (s.options || scene === 'results') return
  if (scene) {
    hide()
    if (s.result) results()
    return
  }
  clear()
}
function action(id) {
  let n = Number(id.match(/\d+$/)?.[0] || 0),
    cmd = id.replace(/\d+$/, ''),
    p = profile,
    g = s.gates[selected]
  if (id === 'pause') return pauseGame()
  if (id === 'speed') {
    p.speed = p.speed === 1 ? 2 : 1
    paint()
    if (!busy) save()
    return
  }
  if (id === 'close') return dismiss()
  if (id === 'full') {
    ;(document.fullscreenElement
      ? document.exitFullscreen()
      : $('game').parentElement.requestFullscreen()
    ).catch(() => toast('当前设备无法使用全屏'))
    return
  }
  if (['music', 'voice', 'sound'].includes(id)) {
    p[id] = !p[id]
    if (id === 'voice' && p.voice) say('start', true)
    volume()
    if (!busy) save()
    pauseGame()
    return
  }
  if (busy) return
  switch (cmd) {
    case 'card':
      if (chosen === n) return clear()
      if (s.ap < 2) return toast('建造需要 2 点行动力')
      if (selected >= 0 && !s.gates[selected]) {
        chosen = n
        mode = 'build'
        return place(selected)
      }
      clear()
      mode = 'build'
      chosen = n
      paint()
      return
    case 'site':
      return place(n)
    case 'raise':
      if (!g || g.r >= 4 || !spend(upgradeCost(g))) return
      g.r++
      emit(sites[selected], colors[g.t], '★'.repeat(g.r))
      play('up')
      say('up')
      break
    case 'sell':
      s.ap = Math.min(6, s.ap + g.r)
      s.gates[selected] = null
      play('crystal')
      break
    case 'move':
      if (!s.ap) return toast('移动需要 1 点行动力')
      mode = 'move'
      $('panel').innerHTML = ''
      paint()
      return
    case 'fast':
      g.fast = !g.fast
      toast(g.fast ? '加速最近的非时光门' : '冻结范围内敌人')
      break
    case 'fuse':
      if (!sites.some((_, i) => canFuse(selected, i)))
        return toast('需要另一扇可配对的三星门，配方见「养成」')
      if (s.ap < 3) return toast('融合需要 3 点行动力')
      mode = 'fuse'
      $('panel').innerHTML = ''
      paint()
      return
    case 'end':
      return fight()
    case 'power':
      if (s.charge < 100) return toast('万门齐开 · ' + s.charge + '%　消灭敌人和发动门可充能')
      s.power = true
      s.charge = 0
      toast('已激活！本回合敌军停步，所有门发动两次')
      break
    case 'gift':
      if (!s.options?.includes(n)) return
      s.gift[n]++
      if (n === 0) s.ap = Math.min(6, s.ap + 3)
      if (n === 3) {
        s.hp = Math.min(s.hp + 6, s.max)
        say('heal', true)
      }
      if (n === 4) charge(50)
      delete s.options
      hide()
      play('crystal')
      break
    case 'map':
      clear()
      chapter = Math.floor((s.level - 1) / 10)
      return world()
    case 'prev':
      chapter--
      return world()
    case 'more':
      chapter++
      return world()
    case 'stage':
      if (n > maxlevel()) return
      if (s.result || (s.round === 1 && !s.gates.some(Boolean))) return start(n)
      scene = 'confirm'
      return box(
        '重新布阵',
        '<p>进入第 ' +
          n +
          ' 关将替换当前战斗。永久养成会保留。</p><div class="row">' +
          btn('close', '取消', 'soft') +
          btn('begin' + n, '进入关卡') +
          '</div>',
      )
    case 'begin':
      return start(n)
    case 'next':
      return start(Math.min(60, s.level + 1))
    case 'retry':
      scene = 'confirm'
      return box(
        '重新开始',
        '<p>放弃本局布阵，从第 1 回合开始？</p><div class="row">' +
          btn('close', '取消', 'soft') +
          btn('restart', '重新开始') +
          '</div>',
      )
    case 'restart':
      return start(s.level)
    case 'help':
      return showHelp()
    case 'waves':
      return waves()
    case 'forge':
      clear()
      return forge()
    case 'tab':
      currentTab = n
      return forge()
    case 'focus':
      fid = n
      return forge()
    case 'level':
      if (p.gold >= cost(fid) && p.lv[fid] < 100) {
        p.gold -= cost(fid)
        p.lv[fid]++
        play('up')
        toast(names[fid] + ' 升至 Lv.' + p.lv[fid])
      }
      break
    case 'tier':
      if (p.gem >= shardCosts[p.tier[fid]]) {
        p.gem -= shardCosts[p.tier[fid]]
        p.tier[fid]++
        play('power')
        say('gift')
        toast(names[fid] + ' · ' + tiers[p.tier[fid]])
      }
      break
    case 'branch':
      p.tree[fid] = n
      play('crystal')
      break
    case 'tal':
      if (totalStars() >= 3 && !has(n)) {
        p.tal.push(n)
        play('power')
      }
      break
    case 'reset':
      p.tal = []
      break
    case 'breed':
      p.breed = n
      break
  }
  save()
  clear()
  if (scene === 'forge') forge()
}
document.addEventListener('pointerdown', (e) => {
  unlock()
  let el = e.target.closest('.card')
  if (el && !busy) dragStart = [e.clientX, e.clientY, Number(el.dataset.act.slice(4))]
})
document.addEventListener('pointermove', (e) => {
  if (!dragStart || busy) return
  let [x, y, n] = dragStart
  if (!dragged && Math.hypot(x - e.clientX, y - e.clientY) > 13) {
    dragged = true
    clear()
    mode = 'build'
    chosen = n
    paint()
  }
  if (dragged) {
    let el = document.querySelector('.selected'),
      r = $('game').getBoundingClientRect()
    if (el) {
      let slot = $('hand').getBoundingClientRect()
      el.style.translate =
        ((e.clientX - slot.left) * $('game').offsetWidth) / r.width -
        el.offsetLeft -
        el.offsetWidth / 2 +
        'px ' +
        (((e.clientY - slot.top) * $('game').offsetHeight) / r.height - el.offsetTop - el.offsetHeight / 2) +
        'px'
      el.style.pointerEvents = 'none'
      el.style.zIndex = 5
    }
  }
})
document.addEventListener('pointerup', (e) => {
  dragStart = null
  if (!dragged) return
  let dst = document.elementFromPoint(e.clientX, e.clientY)?.closest('.site')
  if (dst) action(dst.dataset.act)
  else clear()
  setTimeout(() => (dragged = false), 1)
})
document.addEventListener('pointercancel', () => {
  dragStart = null
  if (dragged) clear()
  dragged = false
})
document.addEventListener('click', (e) => {
  if (dragged) return
  let el = e.target.closest('[data-act]')
  if (el && !el.disabled) {
    play('tap')
    action(el.dataset.act)
  } else if (e.target === $('modal') || (!scene && !busy && !e.target.closest('#panel'))) dismiss()
})
document.addEventListener('keydown', (e) => {
  if (e.repeat) return
  if (e.key === 'Escape') {
    if (scene || mode || selected !== -1) dismiss()
    else pauseGame()
    return
  }
  if (scene || busy) return
  if (e.key === ' ' || /^[1-6]$/.test(e.key)) {
    e.preventDefault()
    unlock()
    action(e.key === ' ' ? 'end' : 'card' + (Number(e.key) - 1))
  }
})
function fit() {
  let w = innerWidth,
    h = innerHeight
  let vertical = w / h < 1.1
  $('game').classList.toggle('portraitMode', vertical)
  if (vertical) {
    $('game').style.transform =
      'translate(-50%,-50%) scale(' + Math.min(w / 900, h / 1140) + ',' + Math.min(h / 1500, w / 491) + ')'
    return
  }
  $('game').style.transform =
    'translate(-50%,-50%) scale(' + Math.min(w / 1600, h / 680) + ',' + Math.min(h / 900, w / 1330) + ')'
}
window.addEventListener('resize', fit)
fit()
if (!s) start(1)
else {
  paint()
  if (s.result) results()
  else if (s.options) choice()
}
requestAnimationFrame(render)
