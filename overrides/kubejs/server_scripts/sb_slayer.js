// 樱空物语 —— 讨伐（Slayer）
// 在主城「讨伐者·茜」处花金币接任务 → 击杀指定怪物攒够战斗经验 → Boss 在身边出现 → 限时击败。

(function () {
  let SB = global.SB
  let L = global.SBL
  let LINE = '━━━━━━━━━━━━━━━━━━━━━━━━━━'

  function getQ(p) {
    let s = p.persistentData.getString('sb_slayer')
    if (!s) return null
    try { return JSON.parse(s) } catch (e) { return null }
  }
  function setQ(p, q) {
    if (q) p.persistentData.putString('sb_slayer', JSON.stringify(q))
    else p.persistentData.remove('sb_slayer')
  }

  function killBoss(server, owner) {
    server.runCommandSilent('kill @e[tag=sb_slayer_boss,tag=sbo_' + owner + ']')
  }

  function menu(p) {
    p.tell(Text.of(LINE).red())
    p.tell(Text.of('  ⚔ 讨伐').red().bold().append(Text.of('   讨伐者·茜：「准备好了吗？」').gray()))
    let q = getQ(p)
    if (q) {
      let s = SB.SLAYERS[q.type]
      let status = q.phase === 'boss' ? 'Boss 已出现！快击败它' : ('击杀进度 ' + Math.floor(q.progress) + '/' + q.need + ' 战斗经验')
      p.tell(Text.of(' 进行中：' + s.name + ' ' + L.roman(q.tier) + '  ').yellow().append(Text.of(status).white())
        .append(Text.of('  [放弃]').darkGray().clickRunCommand('/sb slayer cancel')))
    }
    Object.keys(SB.SLAYERS).forEach(type => {
      let s = SB.SLAYERS[type]
      let lv = L.slayerLevel(p, type)
      let xp = p.persistentData.getDouble('sb_slayer_xp_' + type)
      let next = SB.SLAYER_LEVELS[lv]
      p.tell(Text.of(' ' + s.name).lightPurple().bold().append(Text.of('  讨伐等级 ' + lv + (next ? ' (' + L.fmt(xp) + '/' + L.fmt(next) + ')' : ' 满级')).gray())
        .append(Text.of('  每级 ' + s.levelName).green()))
      let line = Text.of('   ')
      SB.SLAYER_TIERS.forEach((t, i) => {
        let ok = lv >= t.reqLevel
        let b = Text.of('[' + L.roman(i + 1) + ' ' + L.fmt(t.cost) + '金]')
        if (ok) b = b.gold().clickRunCommand('/sb slayer start ' + type + ' ' + (i + 1))
          .hover(Text.of('需要击杀 ' + t.need + ' 战斗经验的怪物\nBoss 生命 ' + t.hp + '  攻击 ' + t.dmg + '\n奖励 ' + L.fmt(t.coins) + ' 金币 + ' + t.xp + ' 讨伐经验'))
        else b = b.darkGray().hover(Text.of('需要讨伐等级 ' + t.reqLevel))
        line = line.append(b).append(Text.of(' '))
      })
      p.tell(line)
    })
    p.tell(Text.of(' 讨伐需要战斗等级 III。在永夜深渊打怪最快。').gray())
    p.tell(Text.of(LINE).red())
  }

  function start(p, type, tier) {
    let s = SB.SLAYERS[type]
    let t = SB.SLAYER_TIERS[tier - 1]
    if (!s || !t) return
    if (getQ(p)) { p.tell(Text.of('你已经有一个讨伐任务了。').red()); return }
    if (L.skillLevel(p, 'combat') < 3) { p.tell(Text.of('需要战斗等级 III。').red()); return }
    if (L.slayerLevel(p, type) < t.reqLevel) { p.tell(Text.of('需要讨伐等级 ' + t.reqLevel + '。').red()); return }
    if (L.coins(p) < t.cost) { p.tell(Text.of('金币不够（需要 ' + L.fmt(t.cost) + '）。').red()); return }
    L.addCoins(p, -t.cost)
    setQ(p, { type: type, tier: tier, progress: 0, need: t.need, phase: 'kill' })
    p.tell(Text.of('⚔ 讨伐开始：' + s.name + ' ' + L.roman(tier)).red().bold())
    p.tell(Text.of('  击杀 ' + s.mobs.map(m => m.replace('minecraft:', '')).join(' / ') + '，攒够 ' + t.need + ' 战斗经验后 Boss 就会出现。').gray())
  }

  function spawnBoss(p, q) {
    let s = SB.SLAYERS[q.type]
    let t = SB.SLAYER_TIERS[q.tier - 1]
    let name = p.username
    let hand = q.type === 'skeleton' ? 'minecraft:bow' : (q.type === 'zombie' ? 'minecraft:iron_sword' : '')
    let handNbt = hand ? '[{id:"' + hand + '",Count:1b},{}]' : '[{},{}]'
    let armor = q.type === 'spider' ? '[{},{},{},{}]' :
      '[{id:"minecraft:iron_boots",Count:1b},{id:"minecraft:iron_leggings",Count:1b},{id:"minecraft:iron_chestplate",Count:1b},{id:"minecraft:golden_helmet",Count:1b}]'
    let nbt = '{Tags:["sb_boss","sb_slayer_boss","sbo_' + name + '"],PersistenceRequired:1b,CustomNameVisible:1b,Glowing:1b,' +
      'CustomName:\'{"text":"☠ ' + s.name + ' ' + L.roman(q.tier) + '","color":"red","bold":true}\',' +
      'HandItems:' + handNbt + ',HandDropChances:[0f,0f],ArmorItems:' + armor + ',ArmorDropChances:[0f,0f,0f,0f],' +
      'ForgeData:{sb_lv:' + (q.tier * 10) + ',sb_boss_owner:"' + name + '"},Health:' + t.hp + 'f,' +
      'Attributes:[{Name:"generic.max_health",Base:' + t.hp + 'd},{Name:"generic.attack_damage",Base:' + t.dmg + 'd},' +
      '{Name:"generic.knockback_resistance",Base:0.8d},{Name:"generic.follow_range",Base:40d}]}'
    let dim = String(p.level.dimension)
    let x = (p.x + 3).toFixed(1), y = p.y.toFixed(1), z = (p.z + 3).toFixed(1)
    p.server.runCommandSilent('execute in ' + dim + ' run summon ' + s.boss + ' ' + x + ' ' + y + ' ' + z + ' ' + nbt)
    if (t.res > 0) p.server.runCommandSilent('effect give @e[tag=sbo_' + name + ',tag=sb_slayer_boss] minecraft:resistance infinite ' + (t.res - 1) + ' true')
    if (q.type === 'spider') p.server.runCommandSilent('effect give @e[tag=sbo_' + name + ',tag=sb_slayer_boss] minecraft:speed infinite ' + Math.min(2, q.tier - 1) + ' true')
    q.phase = 'boss'
    q.bossAt = Date.now()
    setQ(p, q)
    p.server.runCommandSilent('title ' + name + ' title {"text":"☠ Boss 出现了！","color":"red","bold":true}')
    p.server.runCommandSilent('title ' + name + ' subtitle {"text":"' + SB.SLAYER_BOSS_TIME + ' 秒内击败 ' + s.name + '","color":"gray"}')
    p.server.runCommandSilent('execute at ' + name + ' run playsound minecraft:entity.wither.spawn hostile ' + name + ' ~ ~ ~ 0.6 1.2')
  }

  function fail(p, reason) {
    killBoss(p.server, p.username)
    setQ(p, null)
    p.tell(Text.of('✖ 讨伐失败：' + reason).red())
  }

  function addSlayerXp(p, type, amount) {
    let before = L.slayerLevel(p, type)
    p.persistentData.putDouble('sb_slayer_xp_' + type, p.persistentData.getDouble('sb_slayer_xp_' + type) + amount)
    let after = L.slayerLevel(p, type)
    for (let lv = before + 1; lv <= after; lv++) {
      p.stages.add('sbs_' + type + '_' + lv)
      p.tell(Text.of('✦ ' + SB.SLAYERS[type].name + ' 讨伐等级提升到 ' + lv + '！').gold().bold()
        .append(Text.of('  ' + SB.SLAYERS[type].levelName).green()))
      if (lv === 2) p.tell(Text.of('  解锁配方：' + SB.ACCESSORIES[SB.SLAYERS[type].accessory].name).lightPurple())
    }
    if (after > before) L.recalcStats(p)
  }

  global.SBS = {
    menu: menu,
    start: start,
    cancel: function (p) { if (getQ(p)) fail(p, '主动放弃') },
    // 由 sb_skills 的击杀事件调用
    onKill: function (p, ent, xp) {
      let q = getQ(p)
      if (!q || q.phase !== 'kill') return
      if (SB.SLAYERS[q.type].mobs.indexOf(String(ent.type)) < 0) return
      if (ent.tags.contains('sb_slayer_boss')) return
      q.progress += xp
      if (q.progress >= q.need) spawnBoss(p, q)
      else {
        setQ(p, q)
        L.setHud(p, Text.of('⚔ 讨伐进度 ' + Math.floor(q.progress) + '/' + q.need).red(), 40)
      }
    },
    syncStages: function (p) {
      Object.keys(SB.SLAYERS).forEach(type => {
        let lv = L.slayerLevel(p, type)
        for (let i = 1; i <= lv; i++) if (!p.stages.has('sbs_' + type + '_' + i)) p.stages.add('sbs_' + type + '_' + i)
      })
    }
  }

  // Boss 被击败
  EntityEvents.death(event => {
    let ent = event.entity
    if (ent.isPlayer()) {
      let q = getQ(ent)
      if (q && q.phase === 'boss') fail(ent, '你倒下了')
      return
    }
    if (!ent.tags.contains('sb_slayer_boss')) return
    let owner = String(ent.persistentData.getString('sb_boss_owner'))
    let p = event.server.getPlayer(owner)
    if (!p) return
    let q = getQ(p)
    if (!q || q.phase !== 'boss') return
    let s = SB.SLAYERS[q.type]
    let t = SB.SLAYER_TIERS[q.tier - 1]
    setQ(p, null)
    L.addCoins(p, t.coins)
    let n = t.drops[0] + Math.floor(Math.random() * (t.drops[1] - t.drops[0] + 1))
    if (n > 0) L.giveItem(p, s.drop, n)
    // 讨伐额外奖励：灵魂精华，II 阶以上有几率掉装备
    L.giveItem(p, 'kubejs:sb_essence', 5 * q.tier * q.tier)
    let SLAYER_GEAR = { zombie: ['oni_helmet', 'oni_chestplate', 'oni_leggings', 'oni_boots', 'muramasa'],
                        spider: ['silver_knife', 'tengu_chestplate', 'tengu_helmet'],
                        skeleton: ['star_meteor', 'hakurou', 'scarlet_maid_boots'] }
    if (global.SBX && q.tier >= 2 && Math.random() < 0.15 * q.tier) {
      let pool = SLAYER_GEAR[q.type]
      global.SBX.giveLoot(p, 'gear:' + pool[Math.floor(Math.random() * pool.length)], 1, q.tier - 2)
    }
    if (q.tier >= 3 && Math.random() < 0.1) { p.give('kubejs:sb_recomb'); p.tell(Text.of('✦✦ 升阶宝珠！').lightPurple().bold()) }
    if (q.tier >= 2 && Math.random() < 0.3) p.give('kubejs:sb_hpb')
    p.tell(Text.of(LINE).gold())
    p.tell(Text.of('  ✦ 讨伐成功！').gold().bold().append(Text.of('  ' + s.name + ' ' + L.roman(q.tier)).yellow()))
    p.tell(Text.of('  +' + L.fmt(t.coins) + ' 金币   +' + t.xp + ' 讨伐经验' + (n > 0 ? '   掉落 ×' + n : '')).white())
    p.tell(Text.of(LINE).gold())
    addSlayerXp(p, q.type, t.xp)
    p.server.runCommandSilent('execute at ' + p.username + ' run playsound minecraft:ui.toast.challenge_complete player ' + p.username + ' ~ ~ ~ 1 1')
  })

  // 超时检查
  ServerEvents.tick(event => {
    if (event.server.tickCount % 20 !== 0) return
    event.server.players.forEach(p => {
      let q = getQ(p)
      if (q && q.phase === 'boss' && Date.now() - q.bossAt > SB.SLAYER_BOSS_TIME * 1000) fail(p, '超时了')
    })
  })

  PlayerEvents.loggedIn(event => {
    let p = event.player
    global.SBS.syncStages(p)
    let q = getQ(p)
    if (q && q.phase === 'boss' && Date.now() - q.bossAt > SB.SLAYER_BOSS_TIME * 1000) fail(p, '超时了')
  })
})()
