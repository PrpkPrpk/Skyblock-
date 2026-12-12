// 樱空物语 —— 空岛配方

ServerEvents.recipes(event => {
  // 樱花筛网
  event.shaped('kubejs:sakura_sieve', [
    'P P',
    'SSS',
    ' P '
  ], {
    P: 'minecraft:cherry_planks',
    S: 'minecraft:string'
  })

  // 魔法少女之锤
  event.shaped('kubejs:magic_girl_hammer', [
    'CPC',
    ' S ',
    ' S '
  ], {
    C: 'minecraft:cobblestone',
    P: 'minecraft:pink_petals',
    S: 'minecraft:stick'
  })

  // 樱花粉尘 + 水桶 → 黏土球（水桶会返还空桶）
  event.shapeless('4x minecraft:clay_ball', [
    'kubejs:sakura_dust', 'kubejs:sakura_dust', 'kubejs:sakura_dust', 'kubejs:sakura_dust',
    'minecraft:water_bucket'
  ])

  // 粉尘 + 骨粉 → 泥土（泥土是空岛最缺的东西）
  event.shapeless('minecraft:dirt', [
    'kubejs:sakura_dust', 'kubejs:sakura_dust', 'minecraft:bone_meal'
  ])

  // 星之糖果
  event.shapeless('2x kubejs:star_candy', [
    'kubejs:star_fragment', 'minecraft:sugar', 'minecraft:pink_petals'
  ])

  // 4 星之碎片 → 末影珍珠
  event.shaped('minecraft:ender_pearl', [
    ' F ',
    'F F',
    ' F '
  ], { F: 'kubejs:star_fragment' })

  // 史莱姆球：樱花粉尘 + 粉色花瓣 + 水桶（女仆和拴绳都要用）
  event.shapeless('2x minecraft:slime_ball', [
    'kubejs:sakura_dust', 'minecraft:pink_petals', 'minecraft:water_bucket'
  ])

  // 末地传送门框架（虚空里没有要塞）
  event.shaped('minecraft:end_portal_frame', [
    'FFF',
    'ODO',
    'OOO'
  ], {
    F: 'kubejs:star_fragment',
    O: 'minecraft:obsidian',
    D: 'minecraft:diamond'
  })

  // 多余的樱花树苗：2 个 → 1 木棍
  event.shapeless('minecraft:stick', ['minecraft:cherry_sapling', 'minecraft:cherry_sapling'])
})

// ================= SkyBlock：小人 & 收集解锁装备 =================
// 配方需要对应的收集等级（stage：sbc_<收集>_<等级>）才能合成出结果

function sbLocked(recipe, stage) {
  recipe.modifyResult((grid, result) => {
    let p = grid.player
    if (!p || !p.stages.has(stage)) return Item.empty
    return result
  })
}

ServerEvents.recipes(event => {
  let C = global.SB.COLLECTIONS
  Object.keys(C).forEach(key => {
    let col = C[key]
    // 小人 I：8 个材料 + 木制工具（收集 I）
    sbLocked(event.shaped('kubejs:minion_' + key + '_1', ['MMM', 'MTM', 'MMM'], { M: col.item, T: col.tool })
      .id('sakura:minion_' + key + '_1'), 'sbc_' + key + '_1')
    // 小人 II：8 个精炼材料 + 小人 I（收集 III）
    sbLocked(event.shaped('kubejs:minion_' + key + '_2', ['EEE', 'EME', 'EEE'], { E: 'kubejs:enchanted_' + key, M: 'kubejs:minion_' + key + '_1' })
      .id('sakura:minion_' + key + '_2'), 'sbc_' + key + '_3')
    // 小人 III：8 个精炼材料 + 小人 II + 星之碎片（收集 V）
    sbLocked(event.shaped('kubejs:minion_' + key + '_3', ['EFE', 'EME', 'EEE'], { E: 'kubejs:enchanted_' + key, F: 'kubejs:star_fragment', M: 'kubejs:minion_' + key + '_2' })
      .id('sakura:minion_' + key + '_3'), 'sbc_' + key + '_5')
  })

  // 收集 IV 解锁装备
  sbLocked(event.shaped('kubejs:harvest_scythe', ['EE ', ' S ', ' S '], { E: 'kubejs:enchanted_wheat', S: 'minecraft:stick' })
    .id('sakura:harvest_scythe'), 'sbc_wheat_4')
  sbLocked(event.shaped('kubejs:starlight_pickaxe', ['EEE', ' S ', ' S '], { E: 'kubejs:enchanted_cobblestone', S: 'minecraft:stick' })
    .id('sakura:starlight_pickaxe'), 'sbc_cobblestone_4')
  sbLocked(event.shaped('kubejs:sakura_blade_axe', ['EE ', 'ES ', ' S '], { E: 'kubejs:enchanted_oak', S: 'minecraft:stick' })
    .id('sakura:sakura_blade_axe'), 'sbc_oak_4')
  sbLocked(event.shaped('kubejs:magical_girl_wand', [' F ', ' E ', ' S '], { F: 'kubejs:star_fragment', E: 'kubejs:enchanted_rotten_flesh', S: 'minecraft:stick' })
    .id('sakura:magical_girl_wand'), 'sbc_rotten_flesh_4')
})

// ================= 第二阶段：讨伐饰品 =================
ServerEvents.recipes(event => {
  let S = global.SB.SLAYERS
  let center = { zombie: 'kubejs:enchanted_rotten_flesh', spider: 'kubejs:enchanted_string', skeleton: 'kubejs:enchanted_bone' }
  Object.keys(S).forEach(type => {
    sbLocked(event.shaped('kubejs:acc_' + S[type].accessory, ['DDD', 'DCD', 'DDD'], { D: S[type].drop, C: center[type] })
      .id('sakura:acc_' + S[type].accessory), 'sbs_' + type + '_2')
  })
})

// ================= 第三阶段：宝石合成 4 → 1 =================
ServerEvents.recipes(event => {
  Object.keys(global.SB.GEMS).forEach(k => {
    for (let q = 1; q <= 2; q++) {
      let g = 'kubejs:gem_' + k + '_' + q
      event.shapeless('kubejs:gem_' + k + '_' + (q + 1), [g, g, g, g]).id('sakura:gem_' + k + '_' + (q + 1))
    }
  })
})

// ================= 第三阶段：贵金属 + 怪物素材 + 东方魔法材料 =================
// 合成出来的装备会在背包里自动生成数据（底子稀有度 + 随机词条）
ServerEvents.recipes(event => {
  let M = function (k) { return 'kubejs:metal_' + k }
  event.shaped('kubejs:cobalt_sword', [' C ', ' C ', ' Z '], { C: M('cobalt'), Z: 'kubejs:zombie_heart' }).id('sakura:cobalt_sword')
  event.shaped('kubejs:cobalt_drill', ['CCC', ' Z ', ' S '], { C: M('cobalt'), Z: 'kubejs:zombie_heart', S: 'minecraft:stick' }).id('sakura:cobalt_drill')
  event.shaped('kubejs:titan_helmet', ['TTT', 'TBT'], { T: M('titanium'), B: 'kubejs:skeleton_marrow' }).id('sakura:titan_helmet')
  event.shaped('kubejs:titan_chestplate', ['TBT', 'TTT', 'TTT'], { T: M('titanium'), B: 'kubejs:skeleton_marrow' }).id('sakura:titan_chestplate')
  event.shaped('kubejs:titan_leggings', ['TTT', 'TBT', 'T T'], { T: M('titanium'), B: 'kubejs:skeleton_marrow' }).id('sakura:titan_leggings')
  event.shaped('kubejs:titan_boots', ['TBT', 'T T'], { T: M('titanium'), B: 'kubejs:skeleton_marrow' }).id('sakura:titan_boots')
  event.shaped('kubejs:platinum_staff', ['PCP', ' F ', ' S '], { P: M('platinum'), C: 'kubejs:spell_card_shard', F: 'kubejs:fairy_wing', S: 'minecraft:stick' }).id('sakura:platinum_staff')
  event.shaped('kubejs:iridium_blade', [' I ', 'WIW', ' X '], { I: M('iridium'), W: 'kubejs:wraith_soul', X: 'kubejs:spirit_crystal' }).id('sakura:iridium_blade')
  event.shaped('kubejs:murakumo', ['OCO', 'OBO', 'XPX'], { O: M('osmium'), C: 'kubejs:spell_card_shard', B: 'kubejs:iridium_blade', X: 'kubejs:spirit_crystal', P: 'touhou_little_maid:power_point' }).id('sakura:murakumo')
  event.shaped('kubejs:acc_cobalt_charm', [' S ', 'CZC', ' C '], { S: 'minecraft:string', C: M('cobalt'), Z: 'kubejs:zombie_heart' }).id('sakura:acc_cobalt_charm')
  event.shaped('kubejs:acc_palladium_ring', [' P ', 'PVP', ' P '], { P: M('palladium'), V: 'kubejs:spider_venom' }).id('sakura:acc_palladium_ring')
  event.shaped('kubejs:acc_platinum_amulet', ['SPS', ' C ', ' F '], { S: 'minecraft:string', P: M('platinum'), C: 'kubejs:spell_card_shard', F: 'kubejs:fairy_wing' }).id('sakura:acc_platinum_amulet')
  // 妖精之翼 ×4 + 灵力点 → 符卡碎片（东方魔法材料的另一条来源）
  event.shapeless('kubejs:spell_card_shard', ['kubejs:fairy_wing', 'kubejs:fairy_wing', 'kubejs:fairy_wing', 'kubejs:fairy_wing', 'touhou_little_maid:power_point']).id('sakura:spell_card_shard')
})
