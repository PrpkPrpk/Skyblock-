// priority: 10
// 樱空物语 —— 战斗数值：力量 / 暴击 / 防御 / 伤害数字
// 属性值由 server 脚本写进玩家 persistentData：sb_str, sb_cc, sb_cd, sb_dmgbonus, sb_def

function sbFmt(n) {
  return n >= 100 ? String(Math.round(n)) : String(Math.round(n * 10) / 10)
}

ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingHurtEvent', event => {
  let target = event.entity
  let attacker = event.source.entity
  let amount = event.amount

  if (attacker && attacker.isPlayer() && target !== attacker) {
    let d = attacker.persistentData
    let crit = false
    if (d.getBoolean('sb_abil')) {
      // 技能伤害：随智力提高，不吃力量和暴击
      amount = amount * (1 + d.getDouble('sb_int') / 100) * (d.contains('sb_abilmult') ? d.getDouble('sb_abilmult') : 1)
    } else {
      let str = d.getDouble('sb_str')
      let bonus = d.getDouble('sb_dmgbonus')
      let cc = d.contains('sb_cc') ? d.getDouble('sb_cc') : 30
      let cd = d.contains('sb_cd') ? d.getDouble('sb_cd') : 50
      amount = amount * (1 + str / 100) * (1 + bonus / 100)
      let fs = d.getDouble('sb_firststrike')
      if (fs > 0 && target.health >= target.maxHealth) amount = amount * (1 + fs / 100)
      if (d.getBoolean('sb_execute') && target.health < target.maxHealth * 0.3) amount = amount * 1.5
      crit = Math.random() * 100 < cc
      if (crit) amount = amount * (1 + cd / 100)
      let ls = d.getDouble('sb_lifesteal')
      if (ls > 0) attacker.heal(ls)
      if (d.getBoolean('sb_manaonhit')) d.putDouble('sb_mana', d.getDouble('sb_mana') + 1)
    }
    event.setAmount(amount)

    // 浮动伤害数字（text_display，由 server 脚本定时清理）
    let server = attacker.server
    if (server) {
      let txt = crit
        ? '{"text":"✧' + sbFmt(amount) + '✧","color":"gold","bold":true}'
        : '{"text":"' + sbFmt(amount) + '","color":"white"}'
      let x = (target.x + (Math.random() - 0.5)).toFixed(2)
      let y = (target.y + target.bbHeight + 0.3).toFixed(2)
      let z = (target.z + (Math.random() - 0.5)).toFixed(2)
      let dim = String(target.level.dimension)
      server.runCommandSilent('execute in ' + dim + ' run summon minecraft:text_display ' + x + ' ' + y + ' ' + z +
        ' {billboard:"center",Tags:["sb_dmg"],text:\'' + txt + '\'}')
    }
  }

  if (target.isPlayer()) {
    let def = target.persistentData.getDouble('sb_def')
    if (def > 0) event.setAmount(event.amount * 100 / (100 + def))
  }
})

// 作物田不会被踩坏
ForgeEvents.onEvent('net.minecraftforge.event.level.BlockEvent$FarmlandTrampleEvent', event => {
  event.setCanceled(true)
})

// 钓鱼：交给 server 脚本里的 global.SBF 处理（技能、收集、海怪）
ForgeEvents.onEvent('net.minecraftforge.event.entity.player.ItemFishedEvent', event => {
  let p = event.entity
  if (!p || !global.SBF) return
  global.SBF.onFish(p, event)
})

// 讨伐 / 副本 Boss 免疫摔落和窒息，避免被地形秒掉
ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingAttackEvent', event => {
  let t = event.entity
  if (!t.tags || !t.tags.contains('sb_boss')) return
  let id = String(event.source.getMsgId())
  if (id === 'fall' || id === 'inWall' || id === 'drown' || id === 'cramming') event.setCanceled(true)
})
