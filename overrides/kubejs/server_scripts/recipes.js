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
