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
