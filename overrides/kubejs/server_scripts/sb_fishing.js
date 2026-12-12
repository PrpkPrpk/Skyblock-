// 樱空物语 —— 钓鱼技能与海怪

(function () {
  let SB = global.SB
  let L = global.SBL
  let F = SB.FISHING

  function pickCreature(level) {
    let pool = F.creatures.filter(c => level >= c[2])
    let total = 0
    pool.forEach(c => { total += c[6] })
    let r = Math.random() * total
    for (let i = 0; i < pool.length; i++) { r -= pool[i][6]; if (r <= 0) return pool[i] }
    return pool[0]
  }

  function spawnSeaCreature(p, x, y, z) {
    let c = pickCreature(L.skillLevel(p, 'fishing'))
    let dim = String(p.level.dimension)
    let nbt = '{Tags:["sb_sea"],PersistenceRequired:1b,CustomNameVisible:1b,' +
      'CustomName:\'{"text":"' + c[1] + '","color":"aqua"}\',' +
      'ForgeData:{sb_lv:' + Math.max(1, 1 + Math.floor(c[2] / 2)) + ',sb_seaxp:' + c[5] + '},' +
      'Health:' + c[3] + 'f,Attributes:[{Name:"generic.max_health",Base:' + c[3] + 'd},{Name:"generic.attack_damage",Base:' + c[4] + 'd}]}'
    p.server.runCommandSilent('execute in ' + dim + ' run summon ' + c[0] + ' ' + x.toFixed(2) + ' ' + (y + 0.5).toFixed(2) + ' ' + z.toFixed(2) + ' ' + nbt)
    p.tell(Text.of('🌊 ' + c[1] + ' 从水里冒了出来！').aqua().bold())
  }

  global.SBF = {
    onFish: function (p, event) {
      if (!p.server.persistentData.getBoolean('sb_enabled')) return
      let drops = event.drops
      let treasure = false
      drops.forEach(st => {
        let id = String(st.id)
        for (let k in SB.COLLECTIONS) {
          if (SB.COLLECTIONS[k].cat === 'fishing' && SB.COLLECTIONS[k].item === id) L.addCollection(p, k, st.count)
        }
        if (id.indexOf('fish') < 0 && id !== 'minecraft:cod' && id !== 'minecraft:salmon') treasure = true
      })
      L.addSkillXp(p, 'fishing', treasure ? F.treasureXp : F.xp)

      if (L.skillLevel(p, 'fishing') >= F.pearlLevel && Math.random() < F.pearlChance) {
        p.give('kubejs:acc_sea_pearl')
        p.tell(Text.of('✦ 稀有掉落！你钓到了 海之珍珠！').gold().bold())
      }
      let chance = p.persistentData.getDouble('sb_sea')
      if (Math.random() * 100 < chance) {
        let hook = event.getHookEntity()
        if (hook) spawnSeaCreature(p, hook.x, hook.y, hook.z)
      }
    }
  }

  // 击杀海怪：额外的钓鱼经验
  EntityEvents.death(event => {
    let ent = event.entity
    if (!ent.tags.contains('sb_sea')) return
    let p = event.source.player
    if (!p) return
    let xp = ent.persistentData.getInt('sb_seaxp')
    L.addSkillXp(p, 'fishing', xp)
    L.addCoins(p, xp)
  })
})()
