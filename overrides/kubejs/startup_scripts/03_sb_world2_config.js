// priority: 97
// 樱空物语 —— 第三阶段（续）：农场小怪、墓园、六层矿洞、贵金属、素材合成
(function () {
  let SB = global.SB
  // Rhino 不一定支持 Object.assign，自己写一个
  let assign = function (target, src) { Object.keys(src).forEach(k => { target[k] = src[k] }); return target }

  // ---------- 新怪物（经验、金币）----------
  assign(SB.MOB_XP, {
    'minecraft:silverfish': [3, 1, null],
    'touhou_little_maid:fairy': [8, 3, null],
    'graveyard:ghoul': [10, 4, 'rotten_flesh'],
    'graveyard:revenant': [12, 5, 'rotten_flesh'],
    'graveyard:skeleton_creeper': [10, 4, 'bone'],
    'graveyard:acolyte': [12, 5, null],
    'graveyard:wraith': [15, 6, null],
    'graveyard:reaper': [18, 8, null],
    'graveyard:nightmare': [30, 12, null],
    'graveyard:corrupted_pillager': [10, 4, null],
    'graveyard:corrupted_vindicator': [14, 6, null],
    'graveyard:corrupted_evoker': [20, 8, null],
    'graveyard:lich': [300, 150, null],
    'minecraft:magma_cube': [6, 2, null]
  })
  assign(SB.BLOCK_XP, {
    'minecraft:ancient_debris': ['mining', 40, null],
    'minecraft:nether_gold_ore': ['mining', 8, 'gold'],
    'minecraft:nether_quartz_ore': ['mining', 8, null],
    'minecraft:amethyst_block': ['mining', 10, null],
    'minecraft:budding_amethyst': ['mining', 12, null],
    'minecraft:magma_block': ['mining', 3, null],
    'minecraft:blackstone': ['mining', 1, null],
    'minecraft:basalt': ['mining', 1, null],
    'minecraft:calcite': ['mining', 2, null],
    'minecraft:tuff': ['mining', 1, null]
  })

  // ---------- 怪物素材 & 东方魔法材料 ----------
  // [物品, 名字, 掉落几率, 掉落的怪]
  SB.MOB_MATERIALS = [
    ['zombie_heart', '僵尸之心', 0.015, ['minecraft:zombie', 'minecraft:husk', 'graveyard:ghoul', 'graveyard:revenant']],
    ['skeleton_marrow', '骷髅髓', 0.015, ['minecraft:skeleton', 'minecraft:stray', 'graveyard:skeleton_creeper', 'minecraft:wither_skeleton']],
    ['spider_venom', '蛛毒囊', 0.015, ['minecraft:spider', 'minecraft:cave_spider']],
    ['wraith_soul', '怨灵之魂', 0.05, ['graveyard:wraith', 'graveyard:reaper', 'graveyard:nightmare', 'graveyard:acolyte']],
    ['fairy_wing', '妖精之翼', 0.08, ['touhou_little_maid:fairy']],
    ['spell_card_shard', '符卡碎片', 0.03, ['touhou_little_maid:fairy', 'graveyard:lich', 'graveyard:corrupted_evoker']]
  ]
  SB.MAGIC_MATERIALS = { spirit_crystal: '灵力结晶' } // 矿洞第 5 层以上挖矿、巫妖

  // ---------- 贵金属（元素周期表）----------
  SB.METALS = {
    cobalt:    { name: '钴',  sym: 'Co', z: 27, tier: 2, color: [0x3a, 0x6c, 0xd8] },
    titanium:  { name: '钛',  sym: 'Ti', z: 22, tier: 3, color: [0xc8, 0xcc, 0xd8] },
    palladium: { name: '钯',  sym: 'Pd', z: 46, tier: 4, color: [0xd8, 0xd0, 0xb8] },
    platinum:  { name: '铂',  sym: 'Pt', z: 78, tier: 4, color: [0xe8, 0xec, 0xf4] },
    iridium:   { name: '铱',  sym: 'Ir', z: 77, tier: 5, color: [0xb8, 0xe8, 0xe0] },
    osmium:    { name: '锇',  sym: 'Os', z: 76, tier: 6, color: [0x8a, 0xa0, 0xd8] }
  }
  SB.METAL_CHANCE_ORE = 0.004   // 每挖一块矿石
  SB.METAL_CHANCE_STONE = 0.0008 // 每挖一块石头
  SB.METAL_CHANCE_MOB = 0.002   // 墓园 / 矿洞怪

  // ---------- 六层矿洞 ----------
  // palette: [方块, 权重]；mobs: [实体, 权重]
  SB.MINE_TIERS = [
    { name: '煤之矿坑', cost: 1000, req: 0, lv: [1, 5], wall: 'minecraft:stone', floor: 'minecraft:cobblestone', light: 'minecraft:lantern',
      palette: [['minecraft:stone', 70], ['minecraft:coal_ore', 20], ['minecraft:copper_ore', 10]],
      mobs: [['minecraft:zombie', 6], ['minecraft:skeleton', 4]] },
    { name: '铁之矿道', cost: 5000, req: 3, lv: [5, 10], wall: 'minecraft:stone', floor: 'minecraft:andesite', light: 'minecraft:lantern',
      palette: [['minecraft:stone', 65], ['minecraft:iron_ore', 22], ['minecraft:coal_ore', 13]],
      mobs: [['minecraft:zombie', 4], ['minecraft:skeleton', 3], ['minecraft:spider', 3]] },
    { name: '金之矿脉', cost: 15000, req: 6, lv: [10, 15], wall: 'minecraft:deepslate', floor: 'minecraft:polished_deepslate', light: 'minecraft:lantern',
      palette: [['minecraft:deepslate', 60], ['minecraft:deepslate_gold_ore', 18], ['minecraft:deepslate_redstone_ore', 12], ['minecraft:deepslate_lapis_ore', 10]],
      mobs: [['minecraft:cave_spider', 3], ['minecraft:skeleton', 3], ['graveyard:skeleton_creeper', 2], ['minecraft:zombie', 2]] },
    { name: '钻石深渊', cost: 40000, req: 10, lv: [15, 20], wall: 'minecraft:deepslate', floor: 'minecraft:deepslate_tiles', light: 'minecraft:soul_lantern',
      palette: [['minecraft:deepslate', 60], ['minecraft:deepslate_diamond_ore', 14], ['minecraft:deepslate_gold_ore', 14], ['minecraft:tuff', 12]],
      mobs: [['graveyard:ghoul', 3], ['graveyard:revenant', 3], ['minecraft:wither_skeleton', 2], ['minecraft:cave_spider', 2]] },
    { name: '翡翠晶洞', cost: 100000, req: 14, lv: [20, 25], wall: 'minecraft:calcite', floor: 'minecraft:smooth_basalt', light: 'minecraft:soul_lantern',
      palette: [['minecraft:calcite', 45], ['minecraft:deepslate_emerald_ore', 15], ['minecraft:amethyst_block', 20], ['minecraft:deepslate_diamond_ore', 10], ['minecraft:budding_amethyst', 10]],
      mobs: [['graveyard:wraith', 3], ['graveyard:reaper', 2], ['touhou_little_maid:fairy', 3], ['graveyard:revenant', 2]] },
    { name: '远古熔窟', cost: 250000, req: 18, lv: [25, 30], wall: 'minecraft:blackstone', floor: 'minecraft:polished_blackstone_bricks', light: 'minecraft:shroomlight',
      palette: [['minecraft:blackstone', 45], ['minecraft:ancient_debris', 6], ['minecraft:nether_gold_ore', 18], ['minecraft:nether_quartz_ore', 18], ['minecraft:magma_block', 13]],
      mobs: [['minecraft:blaze', 3], ['minecraft:wither_skeleton', 3], ['graveyard:nightmare', 1], ['minecraft:magma_cube', 2]] }
  ]
  SB.MINE_SPACING = 256
  SB.MINE_REGEN_SECONDS = 8
  SB.MINE_TIERS.forEach((t, i) => {
    let key = 'mine' + (i + 1)
    SB.PASSES[key] = { name: t.name + '通行证', cost: t.cost }
    SB.WARPS[key] = { name: '矿洞' + (i + 1) + '·' + t.name, req: t.req > 0 ? ['mining', t.req] : null, pass: key, dim: 'sakura:mines', pos: [i * SB.MINE_SPACING + 0.5, 63, 0.5], tier: i + 1 }
  })
  // 原来的星辉矿洞改名为荒野矿洞（自由开采的地下世界）
  SB.WARPS.mine.name = '星辉荒野（自由开采）'
  SB.PASSES.mine.name = '星辉荒野通行证'
  SB.REGIONS['sakura:mines'] = '矿洞'
  SB.REGIONS['sakura:graveyard'] = '墓园'

  // ---------- 墓园 ----------
  SB.WARPS.graveyard = { name: '墓园', req: null, dim: 'sakura:graveyard', pos: [0.5, 65, 0.5] }
  SB.GRAVEYARD = {
    maxMobs: 12,
    mobs: [['minecraft:zombie', 10, 2, 6], ['graveyard:ghoul', 4, 4, 8], ['graveyard:skeleton_creeper', 3, 4, 8], ['graveyard:revenant', 3, 5, 9],
           ['minecraft:husk', 3, 3, 6], ['graveyard:acolyte', 1, 6, 10], ['graveyard:wraith', 1, 8, 12], ['graveyard:reaper', 0.5, 10, 14]],
    lichEveryMinutes: 15
  }

  // ---------- 麦浪原野小怪 ----------
  SB.FARM_MOBS = { maxMobs: 8, mobs: [['minecraft:zombie', 5, '偷菜贼', 1, 3], ['minecraft:silverfish', 4, '田鼠', 1, 2], ['touhou_little_maid:fairy', 2, '调皮的妖精', 2, 4]] }
  SB.FARM_RARE_DROP = 0.0006 // 收菜掉强力装备

  // ---------- 新装备底子 ----------
  assign(SB.GEAR, {
    // 农夫套装：染色皮革甲
    farmer_helmet:     { name: '农夫草帽', type: 'armor', cls: '头盔', set: 'farmer', rarity: 0, item: 'minecraft:leather_helmet', color: 14205559, stats: { health: 1, farming_fortune: 5 } },
    farmer_chestplate: { name: '农夫布衣', type: 'armor', cls: '胸甲', set: 'farmer', rarity: 0, item: 'minecraft:leather_chestplate', color: 7313995, stats: { health: 2, defense: 4, farming_fortune: 5 } },
    farmer_leggings:   { name: '农夫长裤', type: 'armor', cls: '护腿', set: 'farmer', rarity: 0, item: 'minecraft:leather_leggings', color: 4673362, stats: { health: 2, defense: 3, farming_fortune: 5 } },
    farmer_boots:      { name: '农夫胶鞋', type: 'armor', cls: '靴子', set: 'farmer', rarity: 0, item: 'minecraft:leather_boots', color: 3355443, stats: { health: 1, farming_fortune: 5 } },
    gravekeeper_helmet:     { name: '守墓人兜帽', type: 'armor', cls: '头盔', set: 'gravekeeper', rarity: 1, item: 'minecraft:leather_helmet', color: 2829099, stats: { health: 2, defense: 8, intelligence: 10 } },
    gravekeeper_chestplate: { name: '守墓人长袍', type: 'armor', cls: '胸甲', set: 'gravekeeper', rarity: 1, item: 'minecraft:leather_chestplate', color: 2829099, stats: { health: 4, defense: 14, intelligence: 15 } },
    gravekeeper_leggings:   { name: '守墓人裤', type: 'armor', cls: '护腿', set: 'gravekeeper', rarity: 1, item: 'minecraft:leather_leggings', color: 3881787, stats: { health: 3, defense: 10, intelligence: 10 } },
    gravekeeper_boots:      { name: '守墓人靴', type: 'armor', cls: '靴子', set: 'gravekeeper', rarity: 1, item: 'minecraft:leather_boots', color: 1644825, stats: { health: 2, defense: 6, speed: 3 } },
    rake:            { name: '九齿钉耙', type: 'weapon', cls: '钉耙', rarity: 0, stats: { damage: 6, strength: 5, farming_fortune: 15 } },
    minoriko_sickle: { name: '丰穰之镰', type: 'weapon', cls: '镰刀', rarity: 3, stats: { damage: 12, strength: 25, farming_fortune: 80 }, touhou: '秋穰子', passive: '丰收：农业幸运额外 +50%' },
    gravedigger_shovel: { name: '掘墓铲', type: 'weapon', cls: '铲', rarity: 1, stats: { damage: 9, strength: 10, magic_find: 3 } },
    // 贵金属合成
    cobalt_sword:    { name: '钴钢剑', type: 'weapon', cls: '剑', rarity: 2, stats: { damage: 15, strength: 30, crit_damage: 30 } },
    cobalt_drill:    { name: '钴钻', type: 'tool', cls: '镐', rarity: 2, stats: { mining_fortune: 40, damage: 4 } },
    titan_helmet:     { name: '钛合金头盔', type: 'armor', cls: '头盔', set: 'titan', rarity: 3, stats: { health: 6, defense: 40 } },
    titan_chestplate: { name: '钛合金胸甲', type: 'armor', cls: '胸甲', set: 'titan', rarity: 3, stats: { health: 12, defense: 80 } },
    titan_leggings:   { name: '钛合金护腿', type: 'armor', cls: '护腿', set: 'titan', rarity: 3, stats: { health: 10, defense: 60 } },
    titan_boots:      { name: '钛合金战靴', type: 'armor', cls: '靴子', set: 'titan', rarity: 3, stats: { health: 5, defense: 35 } },
    platinum_staff:  { name: '铂金星杖', type: 'weapon', cls: '法杖', rarity: 3, stats: { damage: 6, intelligence: 250 }, ability: 'fantasy_seal' },
    iridium_blade:   { name: '铱星剑', type: 'weapon', cls: '剑', rarity: 4, stats: { damage: 24, strength: 60, crit_chance: 15, crit_damage: 60 }, ability: 'dash_slash2' },
    murakumo:        { name: '天丛云剑', type: 'weapon', cls: '神剑', rarity: 5, stats: { damage: 30, strength: 100, crit_damage: 100, intelligence: 100 }, ability: 'master_spark', touhou: '森近霖之助', passive: '天丛云：每次攻击回复 1 魔力' }
  })
  assign(SB.GEAR_SETS, {
    farmer: { name: '农夫套装', bonus: { farming_fortune: 30, health: 10 }, desc: '踏实种地的好伙伴' },
    gravekeeper: { name: '守墓人套装', bonus: { magic_find: 10, intelligence: 50 }, desc: '在墓园里掉落更多' },
    titan: { name: '钛合金战甲', bonus: { defense: 120, health: 20 }, desc: '坚不可摧' }
  })
  ;['rake', 'minoriko_sickle', 'gravedigger_shovel', 'cobalt_sword', 'cobalt_drill', 'titan_helmet', 'titan_chestplate', 'titan_leggings', 'titan_boots',
    'platinum_staff', 'iridium_blade', 'murakumo'].forEach(k => SB.GEAR_NEW_ITEMS.push(k))
  SB.RARITIES[5].key = 'mythic'

  // 贵金属饰品
  SB.ACCESSORIES.palladium_ring = { name: '钯金戒指', rarity: 'rare', stats: { crit_chance: 4, magic_find: 5 } }
  SB.ACCESSORIES.platinum_amulet = { name: '铂金护符', rarity: 'epic', stats: { intelligence: 60, health: 4 } }
  SB.ACCESSORIES.cobalt_charm = { name: '钴蓝护身符', rarity: 'uncommon', stats: { defense: 10, mining_fortune: 10 } }

  // ---------- 掉落池 ----------
  SB.LOOT_ZONES['sakura:farm'] = { chance: 0.08, pool: [
    ['farmer_helmet', 20, 1], ['farmer_chestplate', 14, 1], ['farmer_leggings', 16, 1], ['farmer_boots', 20, 1], ['rake', 18, 1], ['bokken', 12, 1] ] }
  SB.LOOT_ZONES['sakura:graveyard'] = { chance: 0.07, books: 0.04, gems: 0.03, metals: ['cobalt', 'titanium'], pool: [
    ['bronze_sword', 20, 1], ['bokken', 10, 1], ['gravedigger_shovel', 14, 2], ['iron_dao', 10, 4], ['miner_helmet', 8, 1], ['miner_boots', 8, 1],
    ['gravekeeper_helmet', 8, 3], ['gravekeeper_chestplate', 5, 4], ['gravekeeper_leggings', 6, 3], ['gravekeeper_boots', 8, 3], ['hakurou', 1, 8] ] }
  let minePools = [
    [['bronze_sword', 20, 1], ['miner_helmet', 15, 1], ['miner_chestplate', 10, 1], ['miner_leggings', 12, 1], ['miner_boots', 15, 1]],
    [['iron_dao', 15, 1], ['miner_chestplate', 10, 1], ['miner_leggings', 10, 1], ['bronze_sword', 10, 1], ['star_meteor', 3, 8]],
    [['iron_dao', 12, 1], ['star_meteor', 8, 1], ['tengu_helmet', 4, 1], ['tengu_boots', 4, 1]],
    [['star_meteor', 10, 1], ['oni_helmet', 5, 1], ['oni_boots', 5, 1], ['oni_leggings', 4, 1], ['oni_chestplate', 3, 1], ['muramasa', 1.5, 17], ['nitori_drill', 1.5, 1]],
    [['oni_chestplate', 5, 1], ['muramasa', 3, 1], ['oni_gourd', 2, 1], ['nitori_drill', 2, 1], ['silver_knife', 2, 1]],
    [['muramasa', 5, 1], ['oni_gourd', 3, 1], ['roukan', 0.5, 28], ['hakkero', 1, 1], ['shadow_blade', 1, 1]]
  ]
  minePools.forEach((pool, i) => {
    SB.LOOT_ZONES['sakura:mines#' + (i + 1)] = { chance: 0.05 + i * 0.01, books: 0.02, gems: 0.02, metalTier: i + 1, pool: pool }
  })
  // 武器屋 / 农具店新增
  SB.SHOPS.farm.items.push(['gear:rake', 1, 300], ['gear:farmer_helmet', 1, 150], ['gear:farmer_chestplate', 1, 250], ['gear:farmer_leggings', 1, 200], ['gear:farmer_boots', 1, 150])
})()
