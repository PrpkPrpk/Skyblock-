// 樱空物语 —— 装备系统核心（global.SBX）
// 装备数据存在物品 NBT 的 SbGear（JSON 字符串）里，每次变化都重新生成名字和说明文字。

(function () {
  let SB = global.SB
  let L = global.SBL
  let LINE = '━━━━━━━━━━━━━━━━━━━━━━━━━━'
  let LivingEntity = Java.loadClass('net.minecraft.world.entity.LivingEntity')
  let AABB = Java.loadClass('net.minecraft.world.phys.AABB')

  // ================= 基础工具 =================
  function sq(s) { return "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'" }
  function jtext(text, color, extra) {
    let o = { text: text, italic: false }
    if (color) o.color = color
    if (extra) Object.keys(extra).forEach(k => { o[k] = extra[k] })
    return o
  }
  function jline(parts) { return JSON.stringify({ text: '', italic: false, extra: parts }) }
  function rnd(a, b) { return a + Math.random() * (b - a) }
  function pick(list, wKey) {
    let total = 0
    list.forEach(e => { total += wKey(e) })
    let x = Math.random() * total
    for (let i = 0; i < list.length; i++) { x -= wKey(list[i]); if (x <= 0) return list[i] }
    return list[list.length - 1]
  }
  function addTo(t, stats, m) {
    Object.keys(stats).forEach(k => { t[k] = (t[k] || 0) + stats[k] * (m === undefined ? 1 : m) })
  }
  function round1(v) { return Math.round(v * 10) / 10 }

  function gearOf(st) {
    if (!st || st.isEmpty() || !st.nbt || !st.nbt.contains('SbGear')) return null
    try { return JSON.parse(String(st.nbt.getString('SbGear'))) } catch (e) { return null }
  }

  // ================= 属性计算 =================
  function itemStats(d) {
    let g = SB.GEAR[d.base]
    let t = {}
    let sp = { dmg_pct: 0, lifesteal: 0, first_strike: 0 }
    if (!g) return { stats: t, special: sp }
    let mult = (1 + 0.15 * (d.r - g.rarity)) * (1 + 0.1 * (d.stars || 0))
    addTo(t, g.stats, mult)
    if (d.hpb) {
      if (g.type === 'armor') addTo(t, { health: 2, defense: 2 }, d.hpb)
      else addTo(t, { damage: 1, strength: 2 }, d.hpb)
    }
    ;(d.affixes || []).forEach(a => addTo(t, a[1]))
    ;(d.gems || []).forEach(gm => {
      if (!gm) return
      let G = SB.GEMS[gm[0]]
      if (G) t[G.stat] = (t[G.stat] || 0) + G.values[gm[1] - 1]
    })
    let ench = d.ench || {}
    Object.keys(ench).forEach(k => {
      let E = SB.ENCHANTS[k]
      if (!E) return
      Object.keys(E.per).forEach(s => {
        let v = E.per[s] * ench[k]
        if (sp[s] !== undefined) sp[s] += v
        else t[s] = (t[s] || 0) + v
      })
    })
    if (d.reforge && SB.REFORGES[g.type]) {
      SB.REFORGES[g.type].forEach(r => { if (r.name === d.reforge) addTo(t, r.stats) })
    }
    return { stats: t, special: sp }
  }

  function gemSlots(d) {
    let g = SB.GEAR[d.base]
    return Math.max(0, Math.min(3, d.r - 1))
  }

  // ================= 生成物品 =================
  function lore(d, res) {
    let g = SB.GEAR[d.base]
    let R = SB.RARITIES[d.r]
    let out = []
    let t = res.stats
    SB.GEAR_STATS.forEach(s => {
      let v = round1(t[s[0]] || 0)
      if (v === 0) return
      out.push(jline([jtext(s[1] + '：', 'gray'), jtext((v > 0 ? '+' : '') + v + (s[3] ? '%' : ''), s[2])]))
    })
    let sp = res.special
    if (sp.dmg_pct) out.push(jline([jtext('伤害加成：', 'gray'), jtext('+' + round1(sp.dmg_pct) + '%', 'red')]))
    let ench = d.ench || {}
    let ek = Object.keys(ench)
    if (ek.length) {
      out.push(jline([jtext('')]))
      let names = ek.map(k => SB.ENCHANTS[k].name + ' ' + L.roman(ench[k]))
      for (let i = 0; i < names.length; i += 3) out.push(jline([jtext(names.slice(i, i + 3).join('，'), 'blue')]))
    }
    let slots = gemSlots(d)
    if (slots > 0) {
      let parts = [jtext('宝石槽：', 'gray')]
      for (let i = 0; i < slots; i++) {
        let gm = (d.gems || [])[i]
        parts.push(gm ? jtext('[' + SB.GEMS[gm[0]].name + '·' + SB.GEM_QUALITIES[gm[1] - 1] + '] ', 'light_purple') : jtext('[空] ', 'dark_gray'))
      }
      out.push(jline(parts))
    }
    if ((d.affixes || []).length) {
      out.push(jline([jtext('')]))
      d.affixes.forEach(a => {
        let k = Object.keys(a[1])[0]
        let s = SB.GEAR_STATS.filter(x => x[0] === k)[0]
        out.push(jline([jtext('✧ ' + a[0] + '：', 'light_purple'), jtext('+' + round1(a[1][k]) + (s && s[3] ? '% ' : ' ') + (s ? s[1] : k), 'light_purple')]))
      })
    }
    if (g.ability) {
      let A = SB.ABILITIES[g.ability]
      out.push(jline([jtext('')]))
      out.push(jline([jtext('技能：' + A.name + '  ', 'gold'), jtext('右键', 'yellow', { bold: true })]))
      out.push(jline([jtext(A.desc, 'gray')]))
      out.push(jline([jtext('魔力消耗：' + A.cost + '   冷却：' + A.cd + ' 秒', 'dark_gray')]))
    }
    if (g.passive) {
      out.push(jline([jtext('')]))
      out.push(jline([jtext('被动：' + g.passive, 'gold')]))
    }
    if (g.set && SB.GEAR_SETS[g.set]) {
      let S = SB.GEAR_SETS[g.set]
      out.push(jline([jtext('')]))
      out.push(jline([jtext('套装效果：' + S.name + '（4 件）', 'gold')]))
      out.push(jline([jtext(Object.keys(S.bonus).map(k => (SB.STAT_NAMES[k] || k) + ' +' + S.bonus[k]).join('  '), 'gray')]))
      out.push(jline([jtext(S.desc, 'gray')]))
    }
    if (d.hpb) out.push(jline([jtext('灵力强化 ×' + d.hpb, 'yellow')]))
    if (g.touhou) out.push(jline([jtext('东方 · ' + g.touhou, 'dark_gray', { italic: true })]))
    out.push(jline([jtext('')]))
    out.push(jline([jtext((d.recomb ? '✦ ' : '') + R.name + ' ' + g.cls + (d.recomb ? ' ✦' : ''), R.color, { bold: true })]))
    return out
  }

  function displayName(d) {
    let g = SB.GEAR[d.base]
    let R = SB.RARITIES[d.r]
    let stars = ''
    for (let i = 0; i < (d.stars || 0); i++) stars += '✪'
    let parts = [jtext((d.reforge ? d.reforge + ' ' : '') + g.name, R.color)]
    if (stars) parts.push(jtext(' ' + stars, 'gold'))
    return jline(parts)
  }

  function build(d) {
    let g = SB.GEAR[d.base]
    let res = itemStats(d)
    let nbt = '{SbGear:' + sq(JSON.stringify(d)) + ',Unbreakable:1b,HideFlags:103,display:{' + (g.color ? 'color:' + g.color + ',' : '') +
      'Name:' + sq(displayName(d)) + ',Lore:[' + lore(d, res).map(sq).join(',') + ']}'
    let dmg = res.stats.damage || 0
    if (g.type !== 'armor' && dmg > 0) {
      nbt += ',AttributeModifiers:[{AttributeName:"generic.attack_damage",Name:"sb_dmg",Amount:' + (dmg - 1).toFixed(2) +
        'd,Operation:0,UUID:[I;5381,1171,9011,1],Slot:"mainhand"},{AttributeName:"generic.attack_speed",Name:"sb_spd",Amount:' +
        (g.type === 'tool' ? '-2.8' : '-2.4') + 'd,Operation:0,UUID:[I;5381,1171,9011,2],Slot:"mainhand"}]'
    }
    if (g.type === 'tool') nbt += ',Enchantments:[{id:"minecraft:efficiency",lvl:5s}]'
    nbt += '}'
    return Item.of(g.item || ('kubejs:' + d.base), 1, nbt)
  }

  function rollAffixes(g, r) {
    let pool = SB.AFFIXES[g.type] || []
    let n = SB.AFFIX_COUNT[r] || 0
    let out = []
    let used = {}
    for (let i = 0; i < n && pool.length; i++) {
      let a = pool[Math.floor(Math.random() * pool.length)]
      if (used[a[0]]) continue
      used[a[0]] = true
      let k = Object.keys(a[1])[0]
      let range = a[1][k]
      let st = {}
      st[k] = Math.round(rnd(range[0], range[1]) * (1 + 0.25 * r))
      out.push([a[0], st])
    }
    return out
  }

  // 生成一件装备。rarity 为 null 时使用底子稀有度；random=true 时带随机词条
  function make(base, rarity, random) {
    let g = SB.GEAR[base]
    if (!g) return null
    let r = rarity === null || rarity === undefined ? g.rarity : Math.max(g.rarity, Math.min(5, rarity))
    let d = { base: base, r: r, stars: 0, hpb: 0, ench: {}, gems: [], affixes: random ? rollAffixes(g, r) : [], reforge: '', recomb: false }
    return build(d)
  }

  function rollRarity(baseR, lv, mf, maxUp) {
    let r = baseR
    let pUp = 0.12 + lv * 0.01 + mf * 0.004
    for (let i = 0; i < (maxUp || 2); i++) if (Math.random() < pUp) r++
    return Math.min(5, r)
  }

  function makeBook(ench, lvl) {
    let E = SB.ENCHANTS[ench]
    let nbt = '{SbBook:' + sq(JSON.stringify({ e: ench, l: lvl })) + ',display:{Name:' +
      sq(jline([jtext('附魔书：' + E.name + ' ' + L.roman(lvl), 'aqua')])) + ',Lore:[' +
      [jline([jtext('可用于：' + E.types.map(x => ({ weapon: '武器', armor: '护甲', tool: '工具' })[x]).join(' / '), 'gray')]),
       jline([jtext('在主城铁匠处 /sb forge 附魔', 'dark_gray')]),
       jline([jtext('两本同级附魔书叠加会升一级', 'dark_gray')])].map(sq).join(',') + ']}}'
    return Item.of('kubejs:sb_book', 1, nbt)
  }
  function bookOf(st) {
    if (!st || st.isEmpty() || String(st.id) !== 'kubejs:sb_book' || !st.nbt) return null
    try { return JSON.parse(String(st.nbt.getString('SbBook'))) } catch (e) { return null }
  }
  function randomBook(maxLvl) {
    let keys = Object.keys(SB.ENCHANTS)
    let k = keys[Math.floor(Math.random() * keys.length)]
    let l = 1 + Math.floor(Math.random() * Math.min(maxLvl, SB.ENCHANTS[k].max))
    return makeBook(k, l)
  }

  // ================= 玩家属性接入 =================
  function applyGear(p, t) {
    let d = p.persistentData
    let sp = { dmg_pct: 0, lifesteal: 0, first_strike: 0 }
    let main = gearOf(p.mainHandItem)
    let execute = false, ability = '', sickle = false
    d.putBoolean('sb_manaonhit', false)
    if (main && SB.GEAR[main.base] && SB.GEAR[main.base].type !== 'armor') {
      let res = itemStats(main)
      Object.keys(res.stats).forEach(k => { if (k !== 'damage') t[k] = (t[k] || 0) + res.stats[k] })
      addTo(sp, res.special)
      if (main.base === 'muramasa') execute = true
      if (main.base === 'murakumo') d.putBoolean('sb_manaonhit', true)
      if (main.base === 'minoriko_sickle') sickle = true
    }
    let setCount = {}
    for (let i = 36; i < 40; i++) {
      let a = gearOf(p.inventory.getItem(i))
      if (!a || !SB.GEAR[a.base] || SB.GEAR[a.base].type !== 'armor') continue
      let res = itemStats(a)
      addTo(t, res.stats)
      addTo(sp, res.special)
      let s = SB.GEAR[a.base].set
      if (s) setCount[s] = (setCount[s] || 0) + 1
    }
    let abilMult = 1, cdr = 0
    Object.keys(setCount).forEach(s => {
      if (setCount[s] < 4) return
      addTo(t, SB.GEAR_SETS[s].bonus)
      if (s === 'oni' && p.health < p.maxHealth / 2) t.strength = (t.strength || 0) + 50
      if (s === 'tengu') L.cmd(p.server, 'effect give ' + p.username + ' minecraft:night_vision 20 0 true')
      if (s === 'scarlet_maid') cdr = 0.3
      if (s === 'hakurei') abilMult = 1.3
      if (s === 'knight' && String(p.level.dimension) === 'sakura:dungeon') t.strength = (t.strength || 0) + 30
    })
    // 临时增益（伊吹瓢）
    let buff = d.getString('sb_buff')
    if (buff) {
      try { let b = JSON.parse(buff); if (Date.now() < b.until) addTo(t, b.stats) } catch (e) { }
    }
    if (sickle) t.farming_fortune = (t.farming_fortune || 0) * 1.5
    t.dmgbonus = (t.dmgbonus || 0) + sp.dmg_pct
    d.putDouble('sb_lifesteal', sp.lifesteal)
    d.putDouble('sb_firststrike', sp.first_strike)
    d.putBoolean('sb_execute', execute)
    d.putDouble('sb_abilmult', abilMult)
    d.putDouble('sb_cdr', cdr)
    d.putDouble('sb_int', t.intelligence || 0)
    d.putDouble('sb_mf', t.magic_find || 0)
    d.putDouble('sb_mfort', t.mining_fortune || 0)
    d.putDouble('sb_ffort', t.farming_fortune || 0)
  }

  function maxMana(p) { return 100 + p.persistentData.getDouble('sb_int') }
  function mana(p) { return p.persistentData.contains('sb_mana') ? p.persistentData.getDouble('sb_mana') : maxMana(p) }

  // ================= 技能 =================
  function enemiesNear(p, x, y, z, r) {
    let list = p.level.getEntitiesOfClass(LivingEntity, new AABB(x - r, y - r, z - r, x + r, y + r, z + r))
    let out = []
    list.forEach(e => {
      if (e === p || e.isPlayer() || !e.isAlive()) return
      if (e.tags.contains('sb_npc')) return
      if (e.getType().getCategory().isFriendly() && !e.tags.contains('sbdg') && !e.tags.contains('sb_boss') && !e.tags.contains('sb_sea')) return
      out.push(e)
    })
    return out
  }
  function abilityHit(p, e, dmg) {
    p.persistentData.putBoolean('sb_abil', true)
    e.invulnerableTime = 0
    e.hurt(p.damageSources().playerAttack(p), dmg)
    p.persistentData.putBoolean('sb_abil', false)
  }
  function solidAt(level, x, y, z) {
    return level.getBlock(Math.floor(x), Math.floor(y), Math.floor(z)).blockState.blocksMotion()
  }
  // 沿视线前进，返回能站立的最远点
  function dashTarget(p, dist, flat) {
    let look = p.lookAngle
    let dx = look.x(), dy = flat ? 0 : look.y(), dz = look.z()
    let len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1
    dx /= len; dy /= len; dz /= len
    let x = p.x, y = p.y, z = p.z
    let path = []
    for (let s = 0.5; s <= dist; s += 0.5) {
      let nx = p.x + dx * s, ny = p.y + dy * s, nz = p.z + dz * s
      if (solidAt(p.level, nx, ny, nz) || solidAt(p.level, nx, ny + 1, nz)) break
      x = nx; y = ny; z = nz
      path.push([x, y, z])
    }
    return { x: x, y: y, z: z, path: path }
  }
  function particle(p, type, x, y, z, spread, count) {
    L.cmd(p.server, 'execute in ' + String(p.level.dimension) + ' run particle ' + type + ' ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' ' + z.toFixed(2) +
      ' ' + spread + ' ' + spread + ' ' + spread + ' 0.02 ' + count + ' force')
  }
  function sound(p, s, pitch) {
    L.cmd(p.server, 'execute at ' + p.username + ' run playsound ' + s + ' player @a ~ ~ ~ 1 ' + (pitch || 1))
  }

  let ABILITY_FN = {
    dash_slash: function (p, d, dist, mult) {
      let res = itemStats(d)
      let base = (res.stats.damage || 5) * (mult || 1.5)
      let t = dashTarget(p, dist || 6, true)
      let hit = {}
      t.path.forEach((pt, i) => {
        if (i % 2 === 0) particle(p, 'minecraft:sweep_attack', pt[0], pt[1] + 1, pt[2], 0.2, 1)
        enemiesNear(p, pt[0], pt[1] + 1, pt[2], 1.8).forEach(e => {
          let id = e.getStringUUID()
          if (!hit[id]) { hit[id] = true; abilityHit(p, e, base) }
        })
      })
      p.teleportTo(t.x, t.y, t.z)
      sound(p, 'minecraft:entity.player.attack.sweep', 0.8)
      return true
    },
    dash_slash2: function (p, d) { return ABILITY_FN.dash_slash(p, d, 8, 2.2) },
    fantasy_seal: function (p, d) {
      let es = enemiesNear(p, p.x, p.y + 1, p.z, 6)
      for (let i = 0; i < 6; i++) {
        let a = i * Math.PI / 3
        particle(p, 'minecraft:end_rod', p.x + Math.cos(a) * 3, p.y + 1.2, p.z + Math.sin(a) * 3, 0.3, 6)
      }
      es.forEach(e => { abilityHit(p, e, 8); particle(p, 'minecraft:enchanted_hit', e.x, e.y + 1, e.z, 0.3, 8) })
      sound(p, 'minecraft:block.amethyst_block.chime', 1.5)
      if (es.length === 0) p.tell(Text.of('周围没有敌人。').gray())
      return true
    },
    master_spark: function (p, d) {
      let look = p.lookAngle
      let ex = p.x, ey = p.y + p.eyeHeight, ez = p.z
      let hit = {}
      for (let s = 1; s <= 16; s++) {
        let x = ex + look.x() * s, y = ey + look.y() * s, z = ez + look.z() * s
        if (solidAt(p.level, x, y, z)) break
        particle(p, 'minecraft:end_rod', x, y, z, 0.15, 3)
        if (s % 3 === 0) particle(p, 'minecraft:firework', x, y, z, 0.3, 2)
        enemiesNear(p, x, y, z, 1.5).forEach(e => {
          let id = e.getStringUUID()
          if (!hit[id]) { hit[id] = true; abilityHit(p, e, 14) }
        })
      }
      sound(p, 'minecraft:entity.generic.explode', 1.6)
      sound(p, 'minecraft:block.beacon.activate', 2)
      return true
    },
    time_skip: function (p, d) {
      let t = dashTarget(p, 8, false)
      particle(p, 'minecraft:portal', p.x, p.y + 1, p.z, 0.4, 20)
      p.teleportTo(t.x, t.y, t.z)
      L.cmd(p.server, 'effect give ' + p.username + ' minecraft:speed 3 1 true')
      sound(p, 'minecraft:entity.enderman.teleport', 1.3)
      return true
    },
    oni_power: function (p, d) {
      p.persistentData.putString('sb_buff', JSON.stringify({ stats: { strength: 40 }, until: Date.now() + 10000 }))
      L.cmd(p.server, 'effect give ' + p.username + ' minecraft:resistance 10 0 true')
      particle(p, 'minecraft:angry_villager', p.x, p.y + 1, p.z, 0.5, 8)
      sound(p, 'minecraft:entity.generic.drink', 0.8)
      L.recalcStats(p)
      return true
    },
    medicine: function (p, d) {
      let list = p.level.getEntitiesOfClass(LivingEntity, new AABB(p.x - 10, p.y - 10, p.z - 10, p.x + 10, p.y + 10, p.z + 10))
      list.forEach(e => { if (e.isPlayer()) { e.heal(e.maxHealth * 0.4); particle(p, 'minecraft:heart', e.x, e.y + 1.5, e.z, 0.4, 5) } })
      sound(p, 'minecraft:entity.player.levelup', 1.8)
      return true
    }
  }

  ItemEvents.rightClicked(event => {
    let p = event.player
    let d = gearOf(event.item)
    if (!d) return
    let g = SB.GEAR[d.base]
    if (!g || !g.ability) return
    let A = SB.ABILITIES[g.ability]
    let pd = p.persistentData
    let cdKey = 'sb_cd_' + g.ability
    let cdMs = A.cd * 1000 * (1 - pd.getDouble('sb_cdr'))
    let left = pd.getDouble(cdKey) + cdMs - Date.now()
    if (left > 0) { L.setHud(p, Text.of('冷却中 ' + (Math.ceil(left / 100) / 10) + ' 秒').red(), 20); return }
    let m = mana(p)
    if (m < A.cost) { L.setHud(p, Text.of('魔力不足！（' + Math.floor(m) + '/' + A.cost + '）').red(), 30); return }
    if (ABILITY_FN[g.ability](p, d)) {
      pd.putDouble('sb_mana', m - A.cost)
      pd.putDouble(cdKey, Date.now())
      L.setHud(p, Text.of('-' + A.cost + ' 魔力（' + A.name + '）').aqua(), 30)
    }
  })

  // 合成 / 指令拿到的“空白”装备：自动生成数据（底子稀有度，随机词条）
  function initInventory(p) {
    let inv = p.inventory
    for (let i = 0; i < 41; i++) {
      let st = inv.getItem(i)
      if (st.isEmpty()) continue
      let id = String(st.id)
      if (id.indexOf('kubejs:') !== 0) continue
      let base = id.substring(7)
      if (!SB.GEAR[base] || SB.GEAR[base].item || gearOf(st)) continue
      inv.setItem(i, make(base, null, true))
    }
  }

  // 魔力回复：每秒 2% + 0.5
  ServerEvents.tick(event => {
    if (event.server.tickCount % 20 !== 0) return
    event.server.players.forEach(p => {
      if (event.server.tickCount % 40 === 0) initInventory(p)
      let mx = maxMana(p)
      let m = Math.min(mx, mana(p) + mx * 0.02 + 0.5)
      p.persistentData.putDouble('sb_mana', m)
    })
  })

  // ================= 掉落 =================
  function dropAt(ent, stack) { ent.block.popItem(stack) }

  function announce(p, stack, d) {
    let R = SB.RARITIES[d.r]
    if (d.r < 2) return
    p.tell(Text.of(d.r >= 4 ? '✦✦ 超稀有掉落！ ' : '✦ 稀有掉落！ ').gold().bold().append(stack.getHoverName()))
    sound(p, d.r >= 4 ? 'minecraft:ui.toast.challenge_complete' : 'minecraft:entity.player.levelup', 1.4)
  }

  function onMobKilled(p, ent, lv) {
    let dim = String(ent.level.dimension)
    let mf = p.persistentData.getDouble('sb_mf')
    let mfm = 1 + mf / 100
    let zone = SB.LOOT_ZONES[dim === 'sakura:mines' && global.SBZ ? dim + '#' + global.SBZ.tierOfX(ent.x) : dim]
    let combatZone = zone || dim === 'sakura:dungeon'
    if (!combatZone) return
    if (zone && Math.random() < zone.chance * (1 + lv * 0.05) * mfm) {
      let pool = zone.pool.filter(e => lv >= e[2])
      if (pool.length) {
        let e = pick(pool, x => x[1])
        let g = SB.GEAR[e[0]]
        let r = rollRarity(g.rarity, lv, mf, 2)
        let stack = make(e[0], r, true)
        dropAt(ent, stack)
        announce(p, stack, gearOf(stack))
      }
    }
    if (Math.random() < SB.ESSENCE_DROP_CHANCE * mfm) dropAt(ent, Item.of('kubejs:sb_essence', 1 + Math.floor(lv / 8)))
    if (Math.random() < SB.BOOK_DROP_CHANCE * mfm * (dim === 'sakura:dungeon' ? 2 : 1)) {
      let b = randomBook(1 + Math.floor(lv / 7))
      dropAt(ent, b)
      p.tell(Text.of('✦ 掉落了一本 ').aqua().append(b.getHoverName()))
    }
    if (lv >= 10 && Math.random() < SB.RECOMB_DROP_CHANCE * mfm) {
      dropAt(ent, Item.of('kubejs:sb_recomb'))
      p.tell(Text.of('✦✦ 超稀有掉落！升阶宝珠').lightPurple().bold())
    }
  }

  // 地牢 / 讨伐奖励里的 gear: 条目
  function giveLoot(p, id, n, bonusR) {
    if (id.indexOf('gear:') === 0) {
      let base = id.substring(5)
      let g = SB.GEAR[base]
      if (!g) return
      let stack = make(base, rollRarity(g.rarity + (bonusR || 0), 10, p.persistentData.getDouble('sb_mf'), 1), true)
      p.give(stack)
      announce(p, stack, gearOf(stack))
    } else if (id.indexOf('book:') === 0) {
      let parts = id.split(':')
      p.give(makeBook(parts[1], parseInt(parts[2])))
    } else {
      L.giveItem(p, id, n)
    }
  }

  // ================= 挖矿 / 种田 =================
  let GEM_BLOCKS = { 'minecraft:stone': 1, 'minecraft:deepslate': 1.5, 'minecraft:tuff': 1.5, 'minecraft:calcite': 2, 'minecraft:dripstone_block': 1, 'minecraft:granite': 1, 'minecraft:diorite': 1, 'minecraft:andesite': 1 }
  function fortuneExtra(f) {
    let n = Math.floor(f / 100)
    if (Math.random() < (f % 100) / 100) n++
    return n
  }
  function onBlockBroken(p, block, id, entry) {
    let dim = String(p.level.dimension)
    if (dim === 'sakura:mine' || dim === 'sakura:mines') {
      if (entry && entry[0] === 'mining' && entry[2] && id.indexOf('_ore') > 0) {
        let n = fortuneExtra(p.persistentData.getDouble('sb_mfort'))
        for (let i = 0; i < n; i++) block.popItem(SB.COLLECTIONS[entry[2]].item)
        if (n > 0) L.addCollection(p, entry[2], n)
      }
      let gb = GEM_BLOCKS[id] || (id.indexOf('_ore') > 0 ? 2 : 0)
      if (gb > 0) {
        let deep = block.y < 0 || (dim === 'sakura:mines' && global.SBZ && global.SBZ.tierOfX(block.x) >= 4)
        let chance = 0.008 * gb * (deep ? 2 : 1) * (1 + L.skillLevel(p, 'mining') * 0.03)
        if (Math.random() < chance) {
          let keys = Object.keys(SB.GEMS)
          let k = keys[Math.floor(Math.random() * keys.length)]
          let q = deep && Math.random() < 0.08 ? 2 : 1
          block.popItem('kubejs:gem_' + k + '_' + q)
          L.setHud(p, Text.of('✦ 挖到了 ' + SB.GEMS[k].name + '（' + SB.GEM_QUALITIES[q - 1] + '）').lightPurple(), 40)
        }
      }
    }
    if (dim === 'sakura:farm' && entry && entry[0] === 'farming' && entry[2]) {
      let n = fortuneExtra(p.persistentData.getDouble('sb_ffort'))
      for (let i = 0; i < n; i++) block.popItem(SB.COLLECTIONS[entry[2]].item)
      if (n > 0) L.addCollection(p, entry[2], n)
    }
  }

  // ================= 强化台 =================
  function sellValue(d) { return Math.round(SB.RARITIES[d.r].sell * (1 + 0.2 * (d.stars || 0) + 0.1 * (d.hpb || 0))) }

  function forgeMenu(p) {
    let st = p.mainHandItem
    let d = gearOf(st)
    p.tell(Text.of(LINE).gold())
    if (!d) {
      p.tell(Text.of('  ⚒ 强化台：把装备拿在主手上再打开。').gold())
      p.tell(Text.of(LINE).gold())
      return
    }
    let g = SB.GEAR[d.base]
    p.tell(Text.of('  ⚒ 强化台  ').gold().bold().append(st.getHoverName()))
    let btn = function (label, cmd, hover, ok) {
      let t = Text.of('[' + label + ']')
      t = ok ? t.green().clickRunCommand(cmd) : t.darkGray()
      return hover ? t.hover(Text.of(hover)) : t
    }
    let row = Text.of(' ')
    if (SB.REFORGES[g.type]) {
      let cost = d.r >= 2 ? SB.REFORGES.costRare : SB.REFORGES.cost
      row = row.append(btn('重铸 ' + L.fmt(cost) + '金', '/sb reforge', '随机一个前缀' + (d.reforge ? '（当前：' + d.reforge + '）' : ''), true)).append(Text.of(' '))
    }
    if ((d.stars || 0) < SB.MAX_STARS) {
      let c = SB.STAR_COST((d.stars || 0) + 1)
      let ok = L.countItem(p, 'kubejs:sb_essence') >= c.essence && L.coins(p) >= c.coins
      row = row.append(btn('升星 ' + (d.stars || 0) + '→' + ((d.stars || 0) + 1), '/sb forge star', '需要 ' + c.essence + ' 灵魂精华 + ' + L.fmt(c.coins) + ' 金币\n每星基础属性 +10%', ok)).append(Text.of(' '))
    }
    if ((d.hpb || 0) < SB.HPB_MAX) {
      row = row.append(btn('灵力强化 ' + (d.hpb || 0) + '/' + SB.HPB_MAX, '/sb forge hpb', '消耗 1 本灵力强化书\n' + (g.type === 'armor' ? '+2 生命 +2 防御' : '+1 伤害 +2 力量'), L.countItem(p, 'kubejs:sb_hpb') > 0)).append(Text.of(' '))
    }
    if (!d.recomb && d.r < 5) {
      row = row.append(btn('升阶', '/sb forge recomb', '消耗 1 颗升阶宝珠，稀有度 +1（属性和宝石槽都会提升）', L.countItem(p, 'kubejs:sb_recomb') > 0))
    }
    p.tell(row)
    // 附魔书
    let inv = p.inventory
    let books = []
    for (let i = 0; i < 36; i++) {
      let b = bookOf(inv.getItem(i))
      if (b && SB.ENCHANTS[b.e].types.indexOf(g.type) >= 0) books.push([i, b])
    }
    if (books.length) {
      let t = Text.of(' 附魔：').aqua()
      books.forEach(e => {
        let E = SB.ENCHANTS[e[1].e]
        t = t.append(btn(E.name + ' ' + L.roman(e[1].l), '/sb forge ench ' + e[0], '花费 ' + L.fmt(SB.ENCHANT_APPLY_COST * e[1].l) + ' 金币', true)).append(Text.of(' '))
      })
      p.tell(t)
    }
    // 宝石
    let slots = gemSlots(d)
    if (slots > 0) {
      let t = Text.of(' 宝石（' + (d.gems || []).filter(x => x).length + '/' + slots + '）：').lightPurple()
      ;(d.gems || []).forEach((gm, i) => {
        if (gm) t = t.append(btn('卸下' + SB.GEMS[gm[0]].name, '/sb forge ungem ' + i, '取回宝石', true)).append(Text.of(' '))
      })
      for (let i = 0; i < 36; i++) {
        let m = String(inv.getItem(i).id).match(/^kubejs:gem_(\w+)_(\d)$/)
        if (m) t = t.append(btn('镶嵌' + SB.GEMS[m[1]].name + '·' + SB.GEM_QUALITIES[parseInt(m[2]) - 1], '/sb forge gem ' + i, '+' + SB.GEMS[m[1]].values[parseInt(m[2]) - 1] + ' ' + SB.STAT_NAMES[SB.GEMS[m[1]].stat], (d.gems || []).filter(x => x).length < slots)).append(Text.of(' '))
      }
      p.tell(t)
    }
    p.tell(Text.of(' ').append(btn('分解 → ' + (SB.RARITIES[d.r].essence * (1 + (d.stars || 0))) + ' 精华', '/sb forge salvage', '装备会消失', true).red())
      .append(Text.of(' ')).append(btn('出售 → ' + L.fmt(sellValue(d)) + ' 金币', '/sb forge sell', '卖给铁匠', true).gold()))
    p.tell(Text.of(LINE).gold())
  }

  function forgeAction(p, action, arg) {
    let st = p.mainHandItem
    let d = gearOf(st)
    if (!d) { p.tell(Text.of('主手没有装备。').red()); return }
    let g = SB.GEAR[d.base]
    let inv = p.inventory
    let done = function (msg) {
      p.mainHandItem = build(d)
      p.tell(Text.of('⚒ ' + msg).gold())
      sound(p, 'minecraft:block.anvil.use', 1.3)
      L.recalcStats(p)
    }
    if (action === 'star') {
      if ((d.stars || 0) >= SB.MAX_STARS) return
      let c = SB.STAR_COST((d.stars || 0) + 1)
      if (L.countItem(p, 'kubejs:sb_essence') < c.essence || L.coins(p) < c.coins) { p.tell(Text.of('材料不够：需要 ' + c.essence + ' 灵魂精华 + ' + L.fmt(c.coins) + ' 金币。').red()); return }
      L.removeItem(p, 'kubejs:sb_essence', c.essence)
      L.addCoins(p, -c.coins)
      d.stars = (d.stars || 0) + 1
      done('升星成功！' + d.stars + ' ✪')
    } else if (action === 'hpb') {
      if ((d.hpb || 0) >= SB.HPB_MAX || !L.removeItem(p, 'kubejs:sb_hpb', 1)) { p.tell(Text.of('没有灵力强化书，或者已经满了。').red()); return }
      d.hpb = (d.hpb || 0) + 1
      done('灵力强化 ×' + d.hpb)
    } else if (action === 'recomb') {
      if (d.recomb || d.r >= 5 || !L.removeItem(p, 'kubejs:sb_recomb', 1)) { p.tell(Text.of('没有升阶宝珠，或者已经升过阶了。').red()); return }
      d.r++
      d.recomb = true
      done('升阶成功！现在是 ' + SB.RARITIES[d.r].name)
    } else if (action === 'ench') {
      let bst = inv.getItem(arg)
      let b = bookOf(bst)
      if (!b) return
      let E = SB.ENCHANTS[b.e]
      if (E.types.indexOf(g.type) < 0) { p.tell(Text.of('这本附魔书不能用在这件装备上。').red()); return }
      let cost = SB.ENCHANT_APPLY_COST * b.l
      if (L.coins(p) < cost) { p.tell(Text.of('需要 ' + L.fmt(cost) + ' 金币。').red()); return }
      d.ench = d.ench || {}
      let cur = d.ench[b.e] || 0
      let nl = cur === b.l && cur < E.max ? cur + 1 : Math.max(cur, b.l)
      if (nl === cur) { p.tell(Text.of('已经有同级或更高的 ' + E.name + ' 了。').red()); return }
      L.addCoins(p, -cost)
      bst.shrink(1)
      d.ench[b.e] = nl
      done('附魔成功：' + E.name + ' ' + L.roman(nl))
    } else if (action === 'gem') {
      let gst = inv.getItem(arg)
      let m = String(gst.id).match(/^kubejs:gem_(\w+)_(\d)$/)
      if (!m) return
      d.gems = (d.gems || []).filter(x => x)
      if (d.gems.length >= gemSlots(d)) { p.tell(Text.of('宝石槽已满。').red()); return }
      gst.shrink(1)
      d.gems.push([m[1], parseInt(m[2])])
      done('镶嵌了 ' + SB.GEMS[m[1]].name)
    } else if (action === 'ungem') {
      let gm = (d.gems || [])[arg]
      if (!gm) return
      d.gems.splice(arg, 1)
      p.give('kubejs:gem_' + gm[0] + '_' + gm[1])
      done('卸下了 ' + SB.GEMS[gm[0]].name)
    } else if (action === 'salvage') {
      let n = SB.RARITIES[d.r].essence * (1 + (d.stars || 0))
      ;(d.gems || []).forEach(gm => { if (gm) p.give('kubejs:gem_' + gm[0] + '_' + gm[1]) })
      st.shrink(1)
      L.giveItem(p, 'kubejs:sb_essence', n)
      p.tell(Text.of('分解完成，获得 ' + n + ' 灵魂精华（宝石已退回）。').gray())
      L.recalcStats(p)
    } else if (action === 'sell') {
      let v = sellValue(d)
      ;(d.gems || []).forEach(gm => { if (gm) p.give('kubejs:gem_' + gm[0] + '_' + gm[1]) })
      st.shrink(1)
      L.addCoins(p, v)
      p.tell(Text.of('卖出装备，获得 ').gold().append(Text.of(L.fmt(v) + ' 金币').yellow()).append(Text.of('（宝石已退回）').gray()))
      L.recalcStats(p)
    }
  }

  // 重铸接入（铁匠 /sb reforge 会先问这里）
  function reforgeGear(p) {
    let d = gearOf(p.mainHandItem)
    if (!d) return false
    let g = SB.GEAR[d.base]
    let list = SB.REFORGES[g.type]
    if (!list) { p.tell(Text.of('这件装备不能重铸。').red()); return true }
    let cost = d.r >= 2 ? SB.REFORGES.costRare : SB.REFORGES.cost
    if (L.coins(p) < cost) { p.tell(Text.of('重铸需要 ' + L.fmt(cost) + ' 金币。').red()); return true }
    let choice = list[Math.floor(Math.random() * list.length)]
    let guard = 0
    while (choice.name === d.reforge && guard++ < 10) choice = list[Math.floor(Math.random() * list.length)]
    L.addCoins(p, -cost)
    d.reforge = choice.name
    p.mainHandItem = build(d)
    L.recalcStats(p)
    p.tell(Text.of('⚒ 重铸成功：').gold().append(Text.of(choice.name).yellow().bold())
      .append(Text.of('  [再来一次 ' + L.fmt(cost) + ']').gray().clickRunCommand('/sb reforge')))
    sound(p, 'minecraft:block.anvil.use', 1.3)
    return true
  }

  // 商店显示名
  function shopName(id) {
    if (id.indexOf('gear:') === 0) {
      let g = SB.GEAR[id.substring(5)]
      let R = SB.RARITIES[g.rarity]
      return Text.of(g.name + '（' + R.name + '）')
    }
    if (id.indexOf('book:') === 0) {
      let parts = id.split(':')
      return Text.of('附魔书：' + SB.ENCHANTS[parts[1]].name + ' ' + L.roman(parseInt(parts[2]))).aqua()
    }
    return Item.of(id).getHoverName()
  }

  global.SBX = {
    gearOf: gearOf, itemStats: itemStats, make: make, build: build, makeBook: makeBook, bookOf: bookOf,
    applyGear: applyGear, mana: mana, maxMana: maxMana, onMobKilled: onMobKilled, giveLoot: giveLoot,
    onBlockBroken: onBlockBroken, forgeMenu: forgeMenu, forgeAction: forgeAction, reforgeGear: reforgeGear,
    sellValue: sellValue, shopName: shopName, rollRarity: rollRarity
  }
})()
