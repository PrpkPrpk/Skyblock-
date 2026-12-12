// priority: 100
// 樱空物语 —— SkyBlock 玩法配置表（startup 和 server 脚本共用）
// 想调数值就改这里，其他脚本都从 global.SB 读取。

global.SB = {
  MAX_SKILL_LEVEL: 25,

  // 技能：图标、颜色、每级属性加成
  SKILLS: {
    farming:  { name: '农业', icon: '☘', color: 'green',  stat: 'health', per: 1,   statName: '❤ 生命' },
    mining:   { name: '挖矿', icon: '⛏', color: 'gray',   stat: 'defense', per: 1,  statName: '❈ 防御' },
    foraging: { name: '采集', icon: '✿', color: 'light_purple', stat: 'strength', per: 1, statName: '❁ 力量' },
    combat:   { name: '战斗', icon: '⚔', color: 'red',    stat: 'crit_chance', per: 0.5, statName: '☣ 暴击率' }
  },

  // 收集等级门槛（I ~ IX）
  COLLECTION_TIERS: [50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000],
  ENCHANTED_RATIO: 160, // 160 个原材料 → 1 个精炼物品

  // 收集：key → 配置。minion 小人产出同一物品。
  COLLECTIONS: {
    wheat:        { cat: 'farming',  name: '小麦',   item: 'minecraft:wheat',        tex: 'minecraft:item/wheat',              price: 1,  tool: 'minecraft:wooden_hoe' },
    carrot:       { cat: 'farming',  name: '胡萝卜', item: 'minecraft:carrot',       tex: 'minecraft:item/carrot',             price: 1,  tool: 'minecraft:wooden_hoe', yield: 2 },
    potato:       { cat: 'farming',  name: '马铃薯', item: 'minecraft:potato',       tex: 'minecraft:item/potato',             price: 1,  tool: 'minecraft:wooden_hoe', yield: 2 },
    pumpkin:      { cat: 'farming',  name: '南瓜',   item: 'minecraft:pumpkin',      tex: 'minecraft:block/pumpkin_side',      price: 4,  tool: 'minecraft:wooden_hoe' },
    melon:        { cat: 'farming',  name: '西瓜',   item: 'minecraft:melon_slice',  tex: 'minecraft:item/melon_slice',        price: 1,  tool: 'minecraft:wooden_hoe', yield: 3 },
    sugar_cane:   { cat: 'farming',  name: '甘蔗',   item: 'minecraft:sugar_cane',   tex: 'minecraft:item/sugar_cane',         price: 2,  tool: 'minecraft:wooden_hoe' },
    cobblestone:  { cat: 'mining',   name: '圆石',   item: 'minecraft:cobblestone',  tex: 'minecraft:block/cobblestone',       price: 1,  tool: 'minecraft:wooden_pickaxe' },
    coal:         { cat: 'mining',   name: '煤炭',   item: 'minecraft:coal',         tex: 'minecraft:item/coal',               price: 2,  tool: 'minecraft:wooden_pickaxe' },
    iron:         { cat: 'mining',   name: '铁',     item: 'minecraft:raw_iron',     tex: 'minecraft:item/raw_iron',           price: 3,  tool: 'minecraft:wooden_pickaxe' },
    gold:         { cat: 'mining',   name: '金',     item: 'minecraft:raw_gold',     tex: 'minecraft:item/raw_gold',           price: 4,  tool: 'minecraft:wooden_pickaxe' },
    lapis:        { cat: 'mining',   name: '青金石', item: 'minecraft:lapis_lazuli', tex: 'minecraft:item/lapis_lazuli',       price: 1,  tool: 'minecraft:wooden_pickaxe', yield: 4 },
    redstone:     { cat: 'mining',   name: '红石',   item: 'minecraft:redstone',     tex: 'minecraft:item/redstone',           price: 1,  tool: 'minecraft:wooden_pickaxe', yield: 4 },
    diamond:      { cat: 'mining',   name: '钻石',   item: 'minecraft:diamond',      tex: 'minecraft:item/diamond',            price: 8,  tool: 'minecraft:wooden_pickaxe' },
    oak:          { cat: 'foraging', name: '橡木',   item: 'minecraft:oak_log',      tex: 'minecraft:block/oak_log',           price: 2,  tool: 'minecraft:wooden_axe' },
    birch:        { cat: 'foraging', name: '白桦木', item: 'minecraft:birch_log',    tex: 'minecraft:block/birch_log',         price: 2,  tool: 'minecraft:wooden_axe' },
    spruce:       { cat: 'foraging', name: '云杉木', item: 'minecraft:spruce_log',   tex: 'minecraft:block/spruce_log',        price: 2,  tool: 'minecraft:wooden_axe' },
    cherry:       { cat: 'foraging', name: '樱花木', item: 'minecraft:cherry_log',   tex: 'minecraft:block/cherry_log',        price: 2,  tool: 'minecraft:wooden_axe' },
    rotten_flesh: { cat: 'combat',   name: '腐肉',   item: 'minecraft:rotten_flesh', tex: 'minecraft:item/rotten_flesh',       price: 2,  tool: 'minecraft:wooden_sword' },
    bone:         { cat: 'combat',   name: '骨头',   item: 'minecraft:bone',         tex: 'minecraft:item/bone',               price: 2,  tool: 'minecraft:wooden_sword' },
    string:       { cat: 'combat',   name: '线',     item: 'minecraft:string',       tex: 'minecraft:item/string',             price: 3,  tool: 'minecraft:wooden_sword' }
  },

  // 方块 → [技能, 经验, 收集key]。作物只在成熟时算（见 CROP_AGE）。
  BLOCK_XP: {
    'minecraft:wheat': ['farming', 4, 'wheat'],
    'minecraft:carrots': ['farming', 3, 'carrot'],
    'minecraft:potatoes': ['farming', 3, 'potato'],
    'minecraft:beetroots': ['farming', 3, null],
    'minecraft:pumpkin': ['farming', 5, 'pumpkin'],
    'minecraft:melon': ['farming', 5, 'melon'],
    'minecraft:sugar_cane': ['farming', 2, 'sugar_cane'],
    'minecraft:cactus': ['farming', 2, null],
    'minecraft:cocoa': ['farming', 3, null],
    'minecraft:nether_wart': ['farming', 4, null],
    'minecraft:stone': ['mining', 1, 'cobblestone'],
    'minecraft:cobblestone': ['mining', 1, 'cobblestone'],
    'minecraft:deepslate': ['mining', 1, null],
    'minecraft:coal_ore': ['mining', 5, 'coal'],
    'minecraft:deepslate_coal_ore': ['mining', 5, 'coal'],
    'minecraft:iron_ore': ['mining', 6, 'iron'],
    'minecraft:deepslate_iron_ore': ['mining', 6, 'iron'],
    'minecraft:copper_ore': ['mining', 4, null],
    'minecraft:deepslate_copper_ore': ['mining', 4, null],
    'minecraft:gold_ore': ['mining', 7, 'gold'],
    'minecraft:deepslate_gold_ore': ['mining', 7, 'gold'],
    'minecraft:lapis_ore': ['mining', 8, 'lapis'],
    'minecraft:deepslate_lapis_ore': ['mining', 8, 'lapis'],
    'minecraft:redstone_ore': ['mining', 8, 'redstone'],
    'minecraft:deepslate_redstone_ore': ['mining', 8, 'redstone'],
    'minecraft:diamond_ore': ['mining', 15, 'diamond'],
    'minecraft:deepslate_diamond_ore': ['mining', 15, 'diamond'],
    'minecraft:emerald_ore': ['mining', 12, null],
    'minecraft:deepslate_emerald_ore': ['mining', 12, null],
    'minecraft:obsidian': ['mining', 20, null],
    'minecraft:oak_log': ['foraging', 6, 'oak'],
    'minecraft:birch_log': ['foraging', 6, 'birch'],
    'minecraft:spruce_log': ['foraging', 6, 'spruce'],
    'minecraft:cherry_log': ['foraging', 6, 'cherry'],
    'minecraft:jungle_log': ['foraging', 6, null],
    'minecraft:acacia_log': ['foraging', 6, null],
    'minecraft:dark_oak_log': ['foraging', 6, null],
    'minecraft:mangrove_log': ['foraging', 6, null]
  },
  CROP_AGE: {
    'minecraft:wheat': '7', 'minecraft:carrots': '7', 'minecraft:potatoes': '7',
    'minecraft:beetroots': '3', 'minecraft:nether_wart': '3', 'minecraft:cocoa': '2'
  },
  // 采矿时一个方块计入的收集数量（作物按掉落估算）
  BLOCK_COLLECT_AMOUNT: { 'minecraft:melon': 5, 'minecraft:lapis_ore': 5, 'minecraft:deepslate_lapis_ore': 5, 'minecraft:redstone_ore': 4, 'minecraft:deepslate_redstone_ore': 4, 'minecraft:carrots': 2, 'minecraft:potatoes': 2 },

  // 怪物 → [基础战斗经验, 基础金币, 收集key]
  MOB_XP: {
    'minecraft:zombie': [6, 2, 'rotten_flesh'],
    'minecraft:husk': [6, 2, 'rotten_flesh'],
    'minecraft:drowned': [7, 2, 'rotten_flesh'],
    'minecraft:zombie_villager': [6, 2, 'rotten_flesh'],
    'minecraft:skeleton': [6, 2, 'bone'],
    'minecraft:stray': [7, 3, 'bone'],
    'minecraft:spider': [8, 3, 'string'],
    'minecraft:cave_spider': [8, 3, 'string'],
    'minecraft:creeper': [8, 3, null],
    'minecraft:witch': [15, 6, null],
    'minecraft:enderman': [20, 8, null],
    'minecraft:slime': [4, 1, null],
    'minecraft:phantom': [10, 4, null],
    'minecraft:pillager': [10, 4, null],
    'minecraft:vindicator': [15, 6, null],
    'minecraft:blaze': [15, 6, null],
    'minecraft:wither_skeleton': [20, 8, null],
    'minecraft:piglin_brute': [25, 10, null]
  },

  // 小人：三个等级的产出间隔（秒）和储量上限
  MINION_TIERS: [
    { interval: 30, storage: 192 },
    { interval: 24, storage: 384 },
    { interval: 18, storage: 640 }
  ],
  MINION_BASE_SLOTS: 5,
  MINION_MAX_SLOTS: 15,

  // 区域
  REGIONS: {
    'minecraft:overworld': '私人岛屿',
    'sakura:hub': '樱之主城',
    'sakura:farm': '麦浪原野',
    'sakura:mine': '星辉矿洞',
    'sakura:forest': '樱之森',
    'sakura:den': '永夜深渊',
    'minecraft:the_nether': '下界',
    'minecraft:the_end': '末地'
  },
  WARPS: {
    island: { name: '我的岛屿', req: null },
    hub:    { name: '樱之主城', req: null,               dim: 'sakura:hub',    pos: [0.5, 64, 0.5] },
    farm:   { name: '麦浪原野', req: ['farming', 1],     dim: 'sakura:farm',   pos: [0.5, -59, 0.5] },
    mine:   { name: '星辉矿洞', req: ['mining', 1],      dim: 'sakura:mine',   pos: [0.5, 40, 0.5] },
    forest: { name: '樱之森',   req: ['foraging', 1],    dim: 'sakura:forest', spread: true },
    den:    { name: '永夜深渊', req: ['combat', 1],      dim: 'sakura:den',    spread: true }
  },

  // NPC 出售价（未列出的收集物品用 COLLECTIONS.price）
  SELL_EXTRA: {
    'minecraft:beetroot': 1, 'minecraft:cactus': 1, 'minecraft:cocoa_beans': 1, 'minecraft:nether_wart': 2,
    'minecraft:iron_ingot': 3, 'minecraft:gold_ingot': 4, 'minecraft:emerald': 6, 'minecraft:raw_copper': 1,
    'minecraft:copper_ingot': 1, 'minecraft:quartz': 2, 'minecraft:obsidian': 9,
    'minecraft:jungle_log': 2, 'minecraft:acacia_log': 2, 'minecraft:dark_oak_log': 2, 'minecraft:mangrove_log': 2,
    'minecraft:spider_eye': 3, 'minecraft:gunpowder': 4, 'minecraft:ender_pearl': 10, 'minecraft:slime_ball': 5,
    'minecraft:blaze_rod': 9, 'minecraft:feather': 1, 'minecraft:leather': 2, 'minecraft:beef': 2,
    'minecraft:porkchop': 2, 'minecraft:chicken': 2, 'minecraft:mutton': 2, 'minecraft:egg': 1,
    'kubejs:star_fragment': 25
  },

  // 主城商店：[物品, 数量, 价格]
  SHOPS: {
    farm:    { name: '农具店·小樱', items: [
      ['minecraft:wheat_seeds', 8, 10], ['minecraft:carrot', 4, 12], ['minecraft:potato', 4, 12],
      ['minecraft:pumpkin_seeds', 2, 20], ['minecraft:melon_seeds', 2, 20], ['minecraft:sugar_cane', 4, 20],
      ['minecraft:bone_meal', 16, 32], ['minecraft:iron_hoe', 1, 150], ['minecraft:bucket', 1, 40] ] },
    builder: { name: '建材屋·雏', items: [
      ['minecraft:dirt', 16, 16], ['minecraft:grass_block', 8, 24], ['minecraft:sand', 16, 24], ['minecraft:gravel', 16, 24],
      ['minecraft:glass', 16, 40], ['minecraft:oak_log', 16, 48], ['minecraft:stone_bricks', 16, 32],
      ['minecraft:torch', 16, 16], ['minecraft:chest', 1, 20], ['minecraft:water_bucket', 1, 60],
      ['minecraft:lava_bucket', 1, 300], ['minecraft:ice', 2, 80], ['minecraft:cherry_sapling', 2, 30], ['minecraft:oak_sapling', 2, 20] ] },
    mining:  { name: '矿具店·铃', items: [
      ['minecraft:stone_pickaxe', 1, 30], ['minecraft:iron_pickaxe', 1, 250], ['minecraft:iron_shovel', 1, 120],
      ['minecraft:torch', 32, 30], ['minecraft:ladder', 16, 30], ['minecraft:lantern', 4, 40] ] },
    weapon:  { name: '武器屋·千夜', items: [
      ['minecraft:stone_sword', 1, 30], ['minecraft:iron_sword', 1, 250], ['minecraft:bow', 1, 200], ['minecraft:arrow', 32, 64],
      ['minecraft:shield', 1, 150], ['minecraft:iron_helmet', 1, 300], ['minecraft:iron_chestplate', 1, 500],
      ['minecraft:iron_leggings', 1, 450], ['minecraft:iron_boots', 1, 250], ['minecraft:diamond_sword', 1, 3000] ] },
    sweets:  { name: '甜品屋·糖糖', items: [
      ['minecraft:bread', 8, 24], ['minecraft:cooked_beef', 8, 48], ['minecraft:golden_carrot', 4, 80],
      ['minecraft:cake', 1, 60], ['kubejs:star_candy', 2, 150] ] }
  },

  ROMAN: ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV',
          'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV']
}

// 每级所需经验（自定曲线）
global.SB.xpForLevel = function (level) {
  return Math.round(25 * Math.pow(level, 1.8))
}
