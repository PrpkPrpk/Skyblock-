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

  // ================= 第二阶段 =================
  let SB = global.SB
  let RAR = { common: 'common', uncommon: 'uncommon', rare: 'rare', epic: 'epic', legendary: 'epic' }

  // 宠物：每种 × 5 个稀有度
  Object.keys(SB.PETS).forEach(type => {
    SB.PET_RARITIES.forEach(r => {
      let b = event.create('pet_' + type + '_' + r.key)
        .texture('kubejs:item/pet_' + type)
        .maxStackSize(1)
        .rarity(RAR[r.key])
      if (r.key === 'legendary' || r.key === 'epic') b.glow(true)
    })
  })

  // 饰品
  Object.keys(SB.ACCESSORIES).forEach(k => {
    event.create('acc_' + k).maxStackSize(1).rarity(RAR[SB.ACCESSORIES[k].rarity])
  })

  // 讨伐材料
  event.create('slayer_rot_core').rarity('rare')
  event.create('slayer_silk').rarity('rare')
  event.create('slayer_bone_shard').rarity('rare')

  // 副本装备
  event.create('knight_helmet', 'helmet').tier('diamond').rarity('rare')
  event.create('knight_chestplate', 'chestplate').tier('diamond').rarity('rare')
  event.create('knight_leggings', 'leggings').tier('diamond').rarity('rare')
  event.create('knight_boots', 'boots').tier('diamond').rarity('rare')
  event.create('knight_sword', 'sword').tier('diamond').rarity('rare')
  event.create('shadow_blade', 'sword').tier('netherite').rarity('epic').glow(true)
  event.create('starlight_staff').maxStackSize(1).rarity('rare')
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

// ================= 第三阶段：装备系统 =================
// 自定义护甲材质（穿在身上的贴图在 assets/minecraft/textures/models/armor/<名字>_layer_1/2.png）
ItemEvents.armorTierRegistry(event => {
  let tiers = {
    sakura_miko: [[1, 3, 2, 1], 'minecraft:item.armor.equip_leather'],
    miner: [[2, 5, 4, 2], 'minecraft:item.armor.equip_iron'],
    tengu: [[2, 6, 5, 2], 'minecraft:item.armor.equip_leather'],
    oni: [[3, 8, 6, 3], 'minecraft:item.armor.equip_netherite'],
    scarlet_maid: [[2, 6, 5, 2], 'minecraft:item.armor.equip_leather'],
    hakurei: [[3, 7, 6, 3], 'minecraft:item.armor.equip_leather'],
    titan: [[3, 8, 6, 3], 'minecraft:item.armor.equip_iron']
  }
  Object.keys(tiers).forEach(k => {
    event.add(k, tier => {
      tier.durabilityMultiplier = 40
      tier.slotProtections = tiers[k][0]
      tier.enchantmentValue = 15
      tier.equipSound = tiers[k][1]
      tier.toughness = 0
      tier.knockbackResistance = 0
    })
  })
})

StartupEvents.registry('item', event => {
  let SB = global.SB
  let RAR = ['common', 'uncommon', 'rare', 'epic', 'epic', 'epic']
  // 贵金属、怪物素材、东方魔法材料
  Object.keys(SB.METALS).forEach(k => event.create('metal_' + k).rarity(SB.METALS[k].tier >= 5 ? 'epic' : 'rare').glow(SB.METALS[k].tier >= 5))
  SB.MOB_MATERIALS.forEach(m => event.create(m[0]).rarity(m[0] === 'spell_card_shard' ? 'epic' : 'uncommon'))
  event.create('spirit_crystal').rarity('epic').glow(true)
  let WEAPON_TIER = { 0: 'wood', 1: 'iron', 2: 'iron', 3: 'diamond', 4: 'netherite' }
  let BASIC = { hakkero: true, oni_gourd: true, eirin_medicine: true }
  SB.GEAR_NEW_ITEMS.forEach(k => {
    let g = SB.GEAR[k]
    let b
    if (g.type === 'armor') {
      let slot = k.substring(k.lastIndexOf('_') + 1)
      b = event.create(k, slot).tier(g.set)
    } else if (g.type === 'tool') {
      b = event.create(k, 'pickaxe').tier('netherite')
    } else if (BASIC[k]) {
      b = event.create(k).maxStackSize(1)
    } else {
      b = event.create(k, 'sword').tier(WEAPON_TIER[g.rarity] || 'netherite')
    }
    b.rarity(RAR[g.rarity])
  })

  // 养成材料
  event.create('sb_essence').rarity('uncommon')          // 灵魂精华：升星
  event.create('sb_hpb').rarity('epic').glow(true)        // 灵力强化书
  event.create('sb_recomb').rarity('epic').glow(true)     // 升阶宝珠
  event.create('sb_book').maxStackSize(1).glow(true)      // 附魔书（具体附魔存在 NBT 里）

  // 宝石：6 种 × 3 品质
  Object.keys(SB.GEMS).forEach(k => {
    for (let q = 1; q <= 3; q++) {
      let b = event.create('gem_' + k + '_' + q).texture('kubejs:item/gem_' + k).rarity(q === 3 ? 'epic' : (q === 2 ? 'rare' : 'uncommon'))
      if (q === 3) b.glow(true)
    }
  })
})
