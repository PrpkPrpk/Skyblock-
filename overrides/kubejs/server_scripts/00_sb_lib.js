// priority: 100
// 樱空物语 —— SkyBlock 公共函数库（其他 server 脚本通过 global.SBL 调用）

(function () {
  let SB = global.SB
  let HEALTH_UUID = '5b1a0e8e-1f2b-4c3d-9e4f-5a6b7c8d0001'
  let hud = {} // 玩家名 → { text, until }

  function fmt(n) {
    n = Math.floor(n)
    let s = String(Math.abs(n))
    let out = ''
    for (let i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) out += ','
      out += s.charAt(i)
    }
    return (n < 0 ? '-' : '') + out
  }

  function roman(n) { return SB.ROMAN[n] || String(n) }

  function cmd(server, c) { return server.runCommandSilent(c) }

  // ---------- 金币 ----------
  function coins(p) { return p.persistentData.getDouble('sb_coins') }
  function bank(p) { return p.persistentData.getDouble('sb_bank') }
  function addCoins(p, n) {
    p.persistentData.putDouble('sb_coins', Math.max(0, coins(p) + n))
  }

  // ---------- 技能 ----------
  function skillXp(p, skill) { return p.persistentData.getDouble('sb_xp_' + skill) }

  // 返回 { level, into, need }：当前等级、本级已获得、本级需要
  function skillInfo(p, skill) {
    let xp = skillXp(p, skill)
    let level = 0
    while (level < SB.MAX_SKILL_LEVEL) {
      let need = SB.xpForLevel(level + 1)
      if (xp < need) return { level: level, into: xp, need: need }
      xp -= need
      level++
    }
    return { level: level, into: 0, need: 0 }
  }
  function skillLevel(p, skill) { return skillInfo(p, skill).level }

  function setHud(p, text, ticks) {
    hud[p.username] = { text: text, until: p.server.tickCount + (ticks || 40) }
  }
  function getHud(p) {
    let h = hud[p.username]
    if (h && h.until > p.server.tickCount) return h.text
    return null
  }

  function recalcStats(p) {
    let d = p.persistentData
    let farming = skillLevel(p, 'farming')
    let mining = skillLevel(p, 'mining')
    let foraging = skillLevel(p, 'foraging')
    let combat = skillLevel(p, 'combat')
    d.putDouble('sb_def', mining * SB.SKILLS.mining.per)
    d.putDouble('sb_str', foraging * SB.SKILLS.foraging.per)
    d.putDouble('sb_cc', 30 + combat * SB.SKILLS.combat.per)
    d.putDouble('sb_cd', 50)
    d.putDouble('sb_dmgbonus', combat * 2)
    let name = p.username
    cmd(p.server, 'attribute ' + name + ' minecraft:generic.max_health modifier remove ' + HEALTH_UUID)
    if (farming > 0) {
      cmd(p.server, 'attribute ' + name + ' minecraft:generic.max_health modifier add ' + HEALTH_UUID +
        ' sb_farming ' + (farming * SB.SKILLS.farming.per) + ' add')
    }
  }

  function addSkillXp(p, skill, amount) {
    if (amount <= 0) return
    let before = skillLevel(p, skill)
    p.persistentData.putDouble('sb_xp_' + skill, skillXp(p, skill) + amount)
    let info = skillInfo(p, skill)
    let s = SB.SKILLS[skill]
    let progress = info.need > 0 ? (fmt(info.into) + '/' + fmt(info.need)) : 'MAX'
    setHud(p, Text.of('+' + (Math.round(amount * 10) / 10) + ' ' + s.name + ' (' + progress + ')').darkAqua(), 40)
    if (info.level > before) {
      for (let lv = before + 1; lv <= info.level; lv++) onLevelUp(p, skill, lv)
      recalcStats(p)
    }
  }

  function onLevelUp(p, skill, lv) {
    let s = SB.SKILLS[skill]
    let reward = 50 * lv
    addCoins(p, reward)
    let bonus = s.per
    p.tell(Text.of('━━━━━━━━━━━━━━━━━━━━━━━━━━').darkAqua())
    p.tell(Text.of(' 技能升级  ').aqua().bold().append(Text.of(s.icon + ' ' + s.name + ' ' + roman(lv - 1) + ' → ' + roman(lv)).darkAqua().bold()))
    p.tell(Text.of(' 奖励').green().bold())
    p.tell(Text.of('  +' + bonus + ' ' + s.statName).white())
    p.tell(Text.of('  +' + fmt(reward) + ' 金币').gold())
    if (lv === 1) {
      Object.keys(SB.WARPS).forEach(k => {
        let w = SB.WARPS[k]
        if (w.req && w.req[0] === skill && w.req[1] === 1) p.tell(Text.of('  解锁区域：' + w.name).lightPurple())
      })
    }
    p.tell(Text.of('━━━━━━━━━━━━━━━━━━━━━━━━━━').darkAqua())
    cmd(p.server, 'execute at ' + p.username + ' run playsound minecraft:entity.player.levelup player ' + p.username + ' ~ ~ ~ 1 1.2')
  }

  // ---------- 收集 ----------
  function collection(p, key) { return p.persistentData.getInt('sb_col_' + key) }
  function collectionTier(p, key) {
    let c = collection(p, key)
    let t = 0
    for (let i = 0; i < SB.COLLECTION_TIERS.length; i++) if (c >= SB.COLLECTION_TIERS[i]) t = i + 1
    return t
  }

  let GEAR_UNLOCKS = {
    wheat: ['kubejs:harvest_scythe', '丰收镰刀'],
    cobblestone: ['kubejs:starlight_pickaxe', '星辉镐'],
    oak: ['kubejs:sakura_blade_axe', '樱刃斧'],
    rotten_flesh: ['kubejs:magical_girl_wand', '魔法少女之杖']
  }

  // 每个收集等级的奖励说明
  function tierRewards(key, tier) {
    let name = SB.COLLECTIONS[key].name
    let r = []
    if (tier === 1) r.push('配方：小人·' + name + ' I')
    if (tier === 2) r.push('配方：精炼' + name + '（/sb compact）')
    if (tier === 3) r.push('配方：小人·' + name + ' II')
    if (tier === 4 && GEAR_UNLOCKS[key]) r.push('配方：' + GEAR_UNLOCKS[key][1])
    if (tier === 5) r.push('配方：小人·' + name + ' III')
    r.push('+' + fmt(tier * tier * 100) + ' 金币')
    r.push('+' + (tier * 20) + ' ' + SB.SKILLS[SB.COLLECTIONS[key].cat].name + '经验')
    return r
  }

  function addCollection(p, key, n) {
    if (!key || n <= 0 || !SB.COLLECTIONS[key]) return
    let before = collectionTier(p, key)
    let first = collection(p, key) === 0
    p.persistentData.putInt('sb_col_' + key, collection(p, key) + n)
    let after = collectionTier(p, key)
    let col = SB.COLLECTIONS[key]
    if (first) p.tell(Text.of('  ✦ 新收集解锁：').gold().append(Text.of(col.name).yellow()))
    for (let t = before + 1; t <= after; t++) {
      p.stages.add('sbc_' + key + '_' + t)
      p.tell(Text.of('━━━━━━━━━━━━━━━━━━━━━━━━━━').yellow())
      p.tell(Text.of(' 收集升级  ').gold().bold().append(Text.of(col.name + ' ' + roman(t)).yellow().bold()))
      let rewards = tierRewards(key, t)
      rewards.forEach(line => p.tell(Text.of('  ' + line).white()))
      p.tell(Text.of('━━━━━━━━━━━━━━━━━━━━━━━━━━').yellow())
      addCoins(p, t * t * 100)
      addSkillXp(p, col.cat, t * 20)
      cmd(p.server, 'execute at ' + p.username + ' run playsound minecraft:ui.toast.challenge_complete player ' + p.username + ' ~ ~ ~ 0.6 1.4')
    }
  }

  // 补发阶段（防止 stage 丢失：登录时按收集数量重新同步）
  function syncStages(p) {
    for (let key in SB.COLLECTIONS) {
      let t = collectionTier(p, key)
      for (let i = 1; i <= t; i++) {
        let st = 'sbc_' + key + '_' + i
        if (!p.stages.has(st)) p.stages.add(st)
      }
    }
  }

  // ---------- 背包操作（只看主背包 36 格）----------
  function countItem(p, id) {
    let inv = p.inventory
    let n = 0
    for (let i = 0; i < 36; i++) {
      let st = inv.getItem(i)
      if (!st.isEmpty() && String(st.id) === id) n += st.count
    }
    return n
  }
  function removeItem(p, id, n) {
    let inv = p.inventory
    for (let i = 0; i < 36 && n > 0; i++) {
      let st = inv.getItem(i)
      if (!st.isEmpty() && String(st.id) === id) {
        let take = Math.min(n, st.count)
        st.shrink(take)
        n -= take
      }
    }
    return n === 0
  }
  function giveItem(p, id, n) {
    let max = Item.of(id).maxStackSize
    while (n > 0) {
      let k = Math.min(n, max)
      p.give(Item.of(id, k))
      n -= k
    }
  }

  function sellPrice(id) {
    if (SB.SELL_EXTRA[id] !== undefined) return SB.SELL_EXTRA[id]
    for (let key in SB.COLLECTIONS) {
      let c = SB.COLLECTIONS[key]
      if (c.item === id) return c.price
      if ('kubejs:enchanted_' + key === id) return c.price * SB.ENCHANTED_RATIO
    }
    return 0
  }

  function region(p) {
    let dim = String(p.level.dimension)
    return SB.REGIONS[dim] || dim
  }

  function rep(ch, n) { let o = ''; for (let i = 0; i < n; i++) o += ch; return o }
  function bar(into, need, len) {
    if (need <= 0) return rep('■', len)
    let filled = Math.max(0, Math.min(len, Math.floor(into / need * len)))
    return rep('■', filled) + rep('□', len - filled)
  }

  global.SBL = {
    fmt: fmt, roman: roman, cmd: cmd, bar: bar,
    coins: coins, bank: bank, addCoins: addCoins,
    skillXp: skillXp, skillInfo: skillInfo, skillLevel: skillLevel, addSkillXp: addSkillXp, recalcStats: recalcStats,
    collection: collection, collectionTier: collectionTier, addCollection: addCollection, tierRewards: tierRewards,
    syncStages: syncStages, GEAR_UNLOCKS: GEAR_UNLOCKS,
    countItem: countItem, removeItem: removeItem, giveItem: giveItem, sellPrice: sellPrice,
    region: region, setHud: setHud, getHud: getHud
  }
})()
