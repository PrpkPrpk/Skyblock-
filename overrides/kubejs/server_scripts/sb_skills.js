// 樱空物语 —— 技能 / 收集来源、魔法少女之锤、怪物等级、HUD

(function () {
  let SB = global.SB
  let L = global.SBL

  let HAMMER_CHAIN = {
    'minecraft:cobblestone': 'minecraft:gravel',
    'minecraft:gravel': 'minecraft:sand',
    'minecraft:sand': 'kubejs:sakura_dust',
    'minecraft:stone': 'minecraft:cobblestone',
    'minecraft:netherrack': 'minecraft:soul_sand'
  }

  // 玩家放置过的方块不给经验/收集（防刷）。重启后清空，够用。
  let placed = {}
  let placedCount = 0
  function bkey(level, b) { return String(level.dimension) + '|' + b.x + '|' + b.y + '|' + b.z }

  BlockEvents.placed(event => {
    if (!event.player) return
    let id = String(event.block.id)
    if (!SB.BLOCK_XP[id] || SB.CROP_AGE[id]) return
    if (placedCount > 50000) { placed = {}; placedCount = 0 }
    placed[bkey(event.level, event.block)] = true
    placedCount++
  })

  BlockEvents.broken(event => {
    let p = event.player
    if (!p) return
    if (global.SBW && global.SBW.protectedBreak(event)) { event.cancel(); return }

    let block = event.block
    let id = String(block.id)
    let held = String(p.mainHandItem.id)
    let cancelAfter = false

    // 魔法少女之锤：圆石→沙砾→沙子→樱花粉尘
    if (held === 'kubejs:magic_girl_hammer' && HAMMER_CHAIN[id] && !p.isCreative()) {
      block.popItem(HAMMER_CHAIN[id])
      block.set('minecraft:air')
      cancelAfter = true
    }

    let k = bkey(event.level, block)
    if (placed[k]) {
      delete placed[k]
      if (cancelAfter) event.cancel()
      return
    }

    let entry = SB.BLOCK_XP[id]
    if (entry) {
      let needAge = SB.CROP_AGE[id]
      let mature = true
      if (needAge) mature = String(block.properties.get('age')) === needAge
      if (mature) {
        L.addSkillXp(p, entry[0], entry[1])
        L.addCollection(p, entry[2], SB.BLOCK_COLLECT_AMOUNT[id] || 1)
        bonusDrop(p, held, entry[0], entry[2], block)
      }
    }
    if (global.SBX && (!needAgeCheck(id) || matureOf(block, id))) {
      global.SBX.onBlockBroken(p, block, id, entry)
      if (global.SBZ) global.SBZ.onBlockBroken(p, block, id, entry)
    }
    if (cancelAfter) event.cancel()
  })

  function needAgeCheck(id) { return !!SB.CROP_AGE[id] }
  function matureOf(block, id) { return String(block.properties.get('age')) === SB.CROP_AGE[id] }

  // 收集解锁的装备：额外掉落
  function bonusDrop(p, held, skill, key, block) {
    if (!key) return
    let item = SB.COLLECTIONS[key].item
    if (held === 'kubejs:harvest_scythe' && skill === 'farming' && Math.random() < 0.3) block.popItem(item)
    if (held === 'kubejs:starlight_pickaxe' && skill === 'mining' && Math.random() < 0.25) block.popItem(item)
    if (held === 'kubejs:sakura_blade_axe' && skill === 'foraging' && Math.random() < 0.3) block.popItem(item)
  }

  // ---------- 打怪 ----------
  EntityEvents.death(event => {
    let ent = event.entity

    // 玩家死亡：在私人岛屿以外死亡会丢掉一半钱包金币（银行里的不会丢）
    if (ent.isPlayer()) {
      if (!ent.server.persistentData.getBoolean('sb_enabled')) return
      let dim = String(ent.level.dimension)
      let c = L.coins(ent)
      if (dim !== 'minecraft:overworld' && c > 0) {
        let lost = Math.floor(c / 2)
        L.addCoins(ent, -lost)
        ent.tell(Text.of('☠ 你倒下了，掉了 ' + L.fmt(lost) + ' 金币……（存进银行就不会丢哦）').red())
      }
      return
    }

    if (global.SBD) global.SBD.onMobDeath(ent)
    let p = event.source.player
    if (!p) return
    let m = SB.MOB_XP[String(ent.type)]
    if (!m) return
    let lv = ent.persistentData.getInt('sb_lv') || 1
    let xp = m[0] * (1 + 0.15 * (lv - 1))
    let coin = m[1] * lv
    if (String(p.mainHandItem.id) === 'kubejs:magical_girl_wand') coin = Math.ceil(coin * 1.5)
    L.addCoins(p, coin)
    L.addSkillXp(p, 'combat', xp)
    L.addCollection(p, m[2], 1)
    if (global.SBS) global.SBS.onKill(p, ent, xp)
    if (global.SBX) global.SBX.onMobKilled(p, ent, lv)
    if (global.SBZ) global.SBZ.onMobKilled(p, ent, lv)
    L.setHud(p, Text.of('+' + L.fmt(coin) + ' 金币  ').gold().append(Text.of('+' + (Math.round(xp * 10) / 10) + ' 战斗').darkAqua()), 40)
  })

  // 永夜深渊里的怪物带等级：离出生点越远越强
  EntityEvents.spawned(event => {
    let ent = event.entity
    let dimS = String(event.level.dimension)
    if (dimS !== 'sakura:den' && dimS !== 'sakura:mine') return
    if (!SB.MOB_XP[String(ent.type)]) return
    if (ent.persistentData.contains('sb_lv')) return
    let lv
    if (dimS === 'sakura:den') lv = Math.min(30, 1 + Math.floor(Math.sqrt(ent.x * ent.x + ent.z * ent.z) / 120))
    else lv = Math.max(1, Math.min(25, 1 + Math.floor((64 - ent.y) / 7)))
    ent.persistentData.putInt('sb_lv', lv)
    let server = event.server
    let uuid = ent.getStringUUID()
    server.scheduleInTicks(1, () => {
      if (!ent.isAlive()) return
      let hp = 0.35 * (lv - 1)
      let dmg = 0.2 * (lv - 1)
      if (hp > 0) {
        server.runCommandSilent('attribute ' + uuid + ' minecraft:generic.max_health modifier add 9c1d0f00-0000-4000-8000-00000000a001 sb_lv ' + hp + ' multiply_base')
        server.runCommandSilent('attribute ' + uuid + ' minecraft:generic.attack_damage modifier add 9c1d0f00-0000-4000-8000-00000000a002 sb_lv ' + dmg + ' multiply_base')
      }
      ent.setHealth(ent.getMaxHealth())
      let mobName = Text.of(ent.getType().getDescription().getString())
      if (lv >= 20) mobName = mobName.darkRed()
      else if (lv >= 10) mobName = mobName.red()
      else if (lv >= 5) mobName = mobName.yellow()
      else mobName = mobName.green()
      ent.setCustomName(Text.of('[Lv' + lv + '] ').gray().append(mobName))
      ent.setCustomNameVisible(true)
    })
  })

  // ---------- 状态栏 + 伤害数字清理 ----------
  ServerEvents.tick(event => {
    let server = event.server
    let t = server.tickCount
    if (t % 15 === 0) {
      server.runCommandSilent('kill @e[type=minecraft:text_display,tag=sb_dmg_old]')
      server.runCommandSilent('tag @e[type=minecraft:text_display,tag=sb_dmg] add sb_dmg_old')
    }
    if (t % 10 !== 0) return
    if (!server.persistentData.getBoolean('sb_enabled')) return
    // 每 2 秒重新汇总属性（饰品、手持武器、盔甲变化）
    if (t % 40 === 0) server.players.forEach(p => L.recalcStats(p))
    server.players.forEach(p => {
      let msg = L.getHud(p)
      if (msg) { p.setStatusMessage(msg); return }
      let hp = Math.ceil(p.health)
      let max = Math.ceil(p.maxHealth)
      let def = p.persistentData.getDouble('sb_def')
      let line = Text.of('❤ ' + hp + '/' + max).red()
        .append(Text.of('   ❈ ' + Math.round(def) + ' 防御').green())
        .append(Text.of('   ✎ ' + Math.floor(global.SBX ? global.SBX.mana(p) : 0) + '/' + Math.floor(global.SBX ? global.SBX.maxMana(p) : 100) + ' 魔力').aqua())
        .append(Text.of('   ⛃ ' + L.fmt(L.coins(p)) + ' 金币').gold())
        .append(Text.of('   ⏣ ' + L.region(p)).lightPurple())
      p.setStatusMessage(line)
    })
  })

  PlayerEvents.respawned(event => {
    if (!event.server.persistentData.getBoolean('sb_enabled')) return
    event.server.scheduleInTicks(2, () => L.recalcStats(event.player))
  })
})()
