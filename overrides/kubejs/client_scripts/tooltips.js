// 樱空物语 —— 物品说明

ItemEvents.tooltip(event => {
  event.add('kubejs:sb_menu', [
    Text.of('右键打开 SkyBlock 菜单').lightPurple(),
    Text.of('技能 · 收集 · 小人 · 传送 · 出售 · 银行').gray(),
    Text.of('也可以输入 /sb').darkGray()
  ])
  event.add('kubejs:hub_gate', [Text.of('右键：前往樱之主城 / 回到自己的岛屿').lightPurple()])
  event.add('kubejs:harvest_scythe', [Text.of('收割成熟作物时 30% 几率额外掉落').green()])
  event.add('kubejs:starlight_pickaxe', [Text.of('挖矿时 25% 几率额外掉落').green()])
  event.add('kubejs:sakura_blade_axe', [Text.of('砍树时 30% 几率额外掉落原木').green()])
  event.add('kubejs:magical_girl_wand', [Text.of('打怪获得的金币 ×1.5').green()])
  event.add(/kubejs:enchanted_.*/, [Text.of('由 160 个原材料精炼而成').aqua(), Text.of('用来合成高级小人和装备').gray()])
  event.add(/kubejs:minion_.*/, [
    Text.of('放在私人岛屿上，会自动产出资源').lightPurple(),
    Text.of('离线也会工作，右键收取').gray()
  ])
})

// ================= 第二阶段 =================
ItemEvents.tooltip(event => {
  let SB = global.SB
  if (!SB || !SB.ACCESSORIES) return
  let N = SB.STAT_NAMES
  let pct = { crit_chance: true, crit_damage: true, speed: true, sea_chance: true }
  let statText = function (stats, mult) {
    let out = []
    Object.keys(stats).forEach(k => {
      let v = Math.round(stats[k] * (mult || 1) * 10) / 10
      out.push(Text.of(N[k] + ' +' + v + (pct[k] ? '%' : '')).green())
    })
    return out
  }

  Object.keys(SB.ACCESSORIES).forEach(k => {
    let a = SB.ACCESSORIES[k]
    event.add('kubejs:acc_' + k, [Text.of('饰品').lightPurple()].concat(statText(a.stats)).concat([Text.of('放在背包里就生效（同种只算一个）').darkGray()]))
  })

  Object.keys(SB.PETS).forEach(type => {
    let cfg = SB.PETS[type]
    SB.PET_RARITIES.forEach(r => {
      event.addAdvanced('kubejs:pet_' + type + '_' + r.key, (item, advanced, text) => {
        let xp = item.nbt ? item.nbt.getDouble('SbPetXp') : 0
        let lv = 1
        while (lv < SB.PET_MAX_LEVEL && xp >= SB.petXpForLevel(lv)) { xp -= SB.petXpForLevel(lv); lv++ }
        text.add(Text.of('宠物 Lv' + lv + ' · ' + SB.SKILLS[cfg.skill].name + '宠物').lightPurple())
        statText(cfg.stats, lv * r.mult).forEach(t => text.add(t))
        text.add(Text.of('右键收进宠物栏，在 /sb pets 里装备').darkGray())
      })
    })
  })

  // 重铸前缀
  event.addAdvanced(Ingredient.all, (item, advanced, text) => {
    if (!item.nbt || !item.nbt.contains('SbReforge')) return
    let name = String(item.nbt.getString('SbReforge'))
    let all = SB.REFORGES.weapon.concat(SB.REFORGES.armor)
    all.forEach(r => {
      if (r.name !== name) return
      text.add(Text.of('重铸：' + name).gold())
      statText(r.stats).forEach(t => text.add(t))
    })
  })

  event.add(['kubejs:slayer_rot_core', 'kubejs:slayer_silk', 'kubejs:slayer_bone_shard'], [
    Text.of('讨伐 Boss 掉落').red(), Text.of('8 个围住对应精炼物品 → 讨伐饰品（讨伐等级 2 解锁）').gray()])
  event.add('kubejs:starlight_staff', [Text.of('右键发射火球（1 秒冷却）').aqua(), Text.of('法师职业装备').gray()])
  event.add(['kubejs:knight_helmet', 'kubejs:knight_chestplate', 'kubejs:knight_leggings', 'kubejs:knight_boots', 'kubejs:knight_sword'],
    [Text.of('地牢掉落').darkRed()])
  event.add('kubejs:shadow_blade', [Text.of('地牢 F4 / F5 掉落').darkRed()])
})

// ================= 第三阶段 =================
ItemEvents.tooltip(event => {
  event.add('kubejs:sb_essence', [Text.of('升星材料：在铁匠处 /sb forge').aqua(), Text.of('分解装备、打怪、讨伐都能获得').gray()])
  event.add('kubejs:sb_hpb', [Text.of('每件装备最多用 10 本').yellow(), Text.of('武器 +1 伤害 +2 力量；护甲 +2 生命 +2 防御').gray()])
  event.add('kubejs:sb_recomb', [Text.of('把一件装备的稀有度提升一级（每件只能一次）').lightPurple()])
  event.add(/kubejs:gem_.*/, [Text.of('在铁匠处镶嵌到装备的宝石槽').lightPurple(), Text.of('4 个同品质可以合成高一级').gray()])
})

ItemEvents.tooltip(event => {
  let SB = global.SB
  if (!SB || !SB.METALS) return
  Object.keys(SB.METALS).forEach(k => {
    let M = SB.METALS[k]
    event.add('kubejs:metal_' + k, [Text.of('贵金属 · 原子序数 ' + M.z).gold(), Text.of('矿洞 ' + M.tier + ' 层以上挖矿或打怪极低几率掉落').gray()])
  })
  event.add(['kubejs:zombie_heart', 'kubejs:skeleton_marrow', 'kubejs:spider_venom', 'kubejs:wraith_soul', 'kubejs:fairy_wing'], [Text.of('怪物素材：用来合成贵金属装备').gray()])
  event.add(['kubejs:spell_card_shard', 'kubejs:spirit_crystal'], [Text.of('东方魔法材料').lightPurple(), Text.of('合成铂金星杖、铱星剑、天丛云剑').gray()])
})
