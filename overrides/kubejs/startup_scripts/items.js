// priority: 50
// 樱空物语 —— 自定义物品与方块
// KubeJS 6 (Minecraft 1.20.1 Forge)

StartupEvents.registry('item', event => {
  // ---- 初版空岛物品 ----
  event.create('sakura_sieve').maxStackSize(1).rarity('uncommon')
  event.create('magic_girl_hammer', 'pickaxe').tier('iron').rarity('uncommon')
  event.create('star_fragment').rarity('rare').glow(true)
  event.create('sakura_dust')
  event.create('star_candy')
    .rarity('rare')
    .food(food => {
      food.hunger(4).saturation(0.6).alwaysEdible()
        .effect('minecraft:speed', 600, 0, 1)
        .effect('minecraft:jump_boost', 600, 0, 1)
        .effect('minecraft:slow_falling', 200, 0, 1)
    })

  // ---- SkyBlock 菜单：樱之魔导书（右键打开菜单）----
  event.create('sb_menu').maxStackSize(1).rarity('epic').glow(true)

  // ---- 精炼物品：每种收集一个，借用原版贴图 + 附魔光效 ----
  let C = global.SB.COLLECTIONS
  Object.keys(C).forEach(key => {
    event.create('enchanted_' + key)
      .texture(C[key].tex)
      .glow(true)
      .rarity('uncommon')
  })

  // ---- 收集解锁的装备 ----
  event.create('harvest_scythe', 'hoe').tier('iron').rarity('rare')     // 小麦 IV
  event.create('starlight_pickaxe', 'pickaxe').tier('diamond').rarity('rare') // 圆石 IV
  event.create('sakura_blade_axe', 'axe').tier('iron').rarity('rare')   // 橡木 IV
  event.create('magical_girl_wand', 'sword').tier('iron').rarity('rare') // 腐肉 IV
})

StartupEvents.registry('block', event => {
  // 小人：每种收集 × 3 级。侧面是小人脸（按等级），顶面是产出物的贴图
  let C = global.SB.COLLECTIONS
  Object.keys(C).forEach(key => {
    for (let t = 1; t <= 3; t++) {
      event.create('minion_' + key + '_' + t)
        .soundType('wood')
        .hardness(0.5)
        .resistance(1200)
        .box(3, 0, 3, 13, 14, 13, true)
        .notSolid()
        .textureAll('kubejs:block/minion_face_' + t)
        .texture('up', C[key].tex)
        .texture('down', 'kubejs:block/minion_base')
        .item(item => item.rarity(t === 3 ? 'rare' : (t === 2 ? 'uncommon' : 'common')))
    }
  })

  // 樱之传送阵：右键回主城 / 回岛屿
  event.create('hub_gate')
    .soundType('stone')
    .hardness(-1)
    .resistance(3600000)
    .lightLevel(0.7)
    .textureAll('kubejs:block/hub_gate')
})
