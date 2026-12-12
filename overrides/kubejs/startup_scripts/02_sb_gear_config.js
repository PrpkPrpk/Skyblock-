// priority: 98
// 樱空物语 —— 第三阶段：装备系统配置
// 所有装备的数值、套装、技能、附魔、宝石、词条、掉落池都在这里。

(function () {
  let SB = global.SB

  // ---------- 稀有度 ----------
  SB.RARITIES = [
    { key: 'common',    name: '普通', color: 'white',        sell: 30,    essence: 1 },
    { key: 'uncommon',  name: '优秀', color: 'green',        sell: 120,   essence: 3 },
    { key: 'rare',      name: '稀有', color: 'blue',         sell: 500,   essence: 8 },
    { key: 'epic',      name: '史诗', color: 'dark_purple',  sell: 2000,  essence: 20 },
    { key: 'legendary', name: '传说', color: 'gold',         sell: 8000,  essence: 50 },
    { key: 'mythic',    name: '神话', color: 'light_purple', sell: 30000, essence: 120 }
  ]

  // ---------- 属性显示 ----------
  SB.GEAR_STATS = [
    ['damage', '伤害', 'red', false], ['strength', '力量', 'red', false], ['crit_chance', '暴击率', 'red', true],
    ['crit_damage', '暴击伤害', 'red', true], ['health', '生命', 'green', false], ['defense', '防御', 'green', false],
    ['speed', '速度', 'green', true], ['intelligence', '智力', 'green', false], ['magic_find', '魔法寻宝', 'aqua', false],
    ['mining_fortune', '挖矿幸运', 'gold', false], ['farming_fortune', '农业幸运', 'gold', false]
  ]
  SB.STAT_NAMES.intelligence = '✎ 智力'
  SB.STAT_NAMES.magic_find = '✯ 魔法寻宝'
  SB.STAT_NAMES.mining_fortune = '☘ 挖矿幸运'
  SB.STAT_NAMES.farming_fortune = '☘ 农业幸运'
  SB.STAT_NAMES.damage = '❁ 伤害'

  // ---------- 技能 ----------
  // cost 魔力，cd 冷却（秒）
  SB.ABILITIES = {
    dash_slash:    { name: '人鬼「未来永劫斩」', desc: '向前突进 6 格，斩击路径上的敌人', cost: 40, cd: 3 },
    dash_slash2:   { name: '断命剑「冥想斩」', desc: '向前突进 8 格，斩击路径上的敌人（伤害更高）', cost: 60, cd: 3 },
    fantasy_seal:  { name: '灵符「梦想封印」', desc: '对周围 6 格内所有敌人造成伤害（随智力提高）', cost: 60, cd: 2 },
    master_spark:  { name: '恋符「极限火花」', desc: '向前方发射 16 格光束（随智力提高）', cost: 100, cd: 4 },
    time_skip:     { name: '幻在「时钟的残骸」', desc: '瞬移到前方 8 格，并获得 3 秒速度提升', cost: 50, cd: 0.5 },
    oni_power:     { name: '鬼符「豪力」', desc: '10 秒内 +40 力量、获得抗性提升', cost: 80, cd: 20 },
    medicine:      { name: '药符「蓬莱之药」', desc: '回复自己和 10 格内队友 40% 生命', cost: 70, cd: 10 }
  }

  // ---------- 套装 ----------
  SB.GEAR_SETS = {
    sakura_miko:  { name: '樱花巫女装', bonus: { farming_fortune: 60, speed: 10 }, desc: '在田里干活更有劲' },
    miner:        { name: '矿工护具',   bonus: { mining_fortune: 40, defense: 30 }, desc: '在矿洞里如鱼得水' },
    tengu:        { name: '白狼天狗装', bonus: { crit_chance: 10, speed: 15 }, desc: '千里眼：永久夜视' },
    oni:          { name: '地底鬼族铠', bonus: { strength: 40, defense: 60 }, desc: '鬼之力：生命低于一半时力量再 +50' },
    scarlet_maid: { name: '红魔馆女仆装', bonus: { crit_damage: 60, speed: 20, intelligence: 80 }, desc: '时停：技能冷却 -30%' },
    hakurei:      { name: '博丽巫女服', bonus: { intelligence: 200 }, desc: '梦想天生：技能伤害 +30%' },
    knight:       { name: '星辰骑士套', bonus: { defense: 80, health: 20 }, desc: '在地牢中力量 +30' }
  }

  // ---------- 装备底子 ----------
  // id: 物品 id 后缀；type: weapon / armor / tool；rarity: 基础稀有度下标；stats: 基础属性
  SB.GEAR = {
    // 武器
    bokken:        { name: '木刀', type: 'weapon', cls: '剑', rarity: 0, stats: { damage: 5 } },
    bronze_sword:  { name: '青铜剑', type: 'weapon', cls: '剑', rarity: 0, stats: { damage: 7, strength: 5 } },
    iron_dao:      { name: '玄铁刀', type: 'weapon', cls: '刀', rarity: 1, stats: { damage: 10, strength: 15, crit_chance: 5 } },
    star_meteor:   { name: '星陨剑', type: 'weapon', cls: '剑', rarity: 2, stats: { damage: 14, strength: 25, crit_damage: 20 } },
    muramasa:      { name: '妖刀·村正', type: 'weapon', cls: '刀', rarity: 3, stats: { damage: 18, strength: 30, crit_chance: 10, crit_damage: 50 },
                     passive: '妖刀：对生命低于 30% 的敌人伤害 +50%' },
    hakurou:       { name: '白楼剑', type: 'weapon', cls: '剑', rarity: 2, stats: { damage: 12, strength: 20, intelligence: 40 }, ability: 'dash_slash', touhou: '魂魄妖梦' },
    roukan:        { name: '楼观剑', type: 'weapon', cls: '剑', rarity: 4, stats: { damage: 22, strength: 50, crit_damage: 40, intelligence: 60 }, ability: 'dash_slash2', touhou: '魂魄妖梦' },
    silver_knife:  { name: '银制飞刀', type: 'weapon', cls: '短刀', rarity: 2, stats: { damage: 10, crit_chance: 8, crit_damage: 25, speed: 5, intelligence: 40 }, ability: 'time_skip', touhou: '十六夜咲夜' },
    gohei:         { name: '御币', type: 'weapon', cls: '法器', rarity: 2, stats: { damage: 6, intelligence: 120 }, ability: 'fantasy_seal', touhou: '博丽灵梦' },
    hakkero:       { name: '迷你八卦炉', type: 'weapon', cls: '法器', rarity: 3, stats: { damage: 4, intelligence: 200 }, ability: 'master_spark', touhou: '雾雨魔理沙' },
    oni_gourd:     { name: '伊吹瓢', type: 'weapon', cls: '法器', rarity: 3, stats: { damage: 3, intelligence: 50, strength: 20 }, ability: 'oni_power', touhou: '伊吹萃香' },
    eirin_medicine:{ name: '蓬莱药壶', type: 'weapon', cls: '法器', rarity: 3, stats: { intelligence: 100, health: 10 }, ability: 'medicine', touhou: '八意永琳' },
    knight_sword:  { name: '星辰骑士剑', type: 'weapon', cls: '剑', rarity: 2, stats: { damage: 13, strength: 20, defense: 10 } },
    shadow_blade:  { name: '凋零之影', type: 'weapon', cls: '剑', rarity: 4, stats: { damage: 20, strength: 40, crit_damage: 50 } },
    // 工具
    nitori_drill:  { name: '河童钻头', type: 'tool', cls: '镐', rarity: 3, stats: { mining_fortune: 60, damage: 5 }, touhou: '河城荷取' },
    // 护甲：set_slot
    sakura_miko_helmet:     { name: '樱花巫女发饰', type: 'armor', cls: '头盔', set: 'sakura_miko', rarity: 1, stats: { health: 3, farming_fortune: 10 } },
    sakura_miko_chestplate: { name: '樱花巫女服',   type: 'armor', cls: '胸甲', set: 'sakura_miko', rarity: 1, stats: { health: 5, defense: 10, farming_fortune: 15 } },
    sakura_miko_leggings:   { name: '樱花巫女袴',   type: 'armor', cls: '护腿', set: 'sakura_miko', rarity: 1, stats: { health: 4, defense: 8, farming_fortune: 10 } },
    sakura_miko_boots:      { name: '樱花木屐',     type: 'armor', cls: '靴子', set: 'sakura_miko', rarity: 1, stats: { health: 2, farming_fortune: 10, speed: 3 } },
    miner_helmet:     { name: '矿工头灯盔', type: 'armor', cls: '头盔', set: 'miner', rarity: 0, stats: { defense: 10, mining_fortune: 5 } },
    miner_chestplate: { name: '矿工背心',   type: 'armor', cls: '胸甲', set: 'miner', rarity: 0, stats: { defense: 20, mining_fortune: 10 } },
    miner_leggings:   { name: '矿工护腿',   type: 'armor', cls: '护腿', set: 'miner', rarity: 0, stats: { defense: 15, mining_fortune: 5 } },
    miner_boots:      { name: '矿工靴',     type: 'armor', cls: '靴子', set: 'miner', rarity: 0, stats: { defense: 8, mining_fortune: 5 } },
    tengu_helmet:     { name: '天狗头巾', type: 'armor', cls: '头盔', set: 'tengu', rarity: 2, stats: { health: 3, defense: 12, crit_chance: 3 }, touhou: '犬走椛' },
    tengu_chestplate: { name: '天狗战衣', type: 'armor', cls: '胸甲', set: 'tengu', rarity: 2, stats: { health: 6, defense: 25, crit_damage: 10 }, touhou: '犬走椛' },
    tengu_leggings:   { name: '天狗绑腿', type: 'armor', cls: '护腿', set: 'tengu', rarity: 2, stats: { health: 5, defense: 20, crit_chance: 2 }, touhou: '犬走椛' },
    tengu_boots:      { name: '天狗高齿屐', type: 'armor', cls: '靴子', set: 'tengu', rarity: 2, stats: { health: 2, defense: 10, speed: 5 }, touhou: '犬走椛' },
    oni_helmet:     { name: '鬼角兜', type: 'armor', cls: '头盔', set: 'oni', rarity: 3, stats: { health: 5, defense: 30, strength: 10 }, touhou: '星熊勇仪' },
    oni_chestplate: { name: '鬼族胴丸', type: 'armor', cls: '胸甲', set: 'oni', rarity: 3, stats: { health: 10, defense: 60, strength: 15 }, touhou: '星熊勇仪' },
    oni_leggings:   { name: '鬼族佩楯', type: 'armor', cls: '护腿', set: 'oni', rarity: 3, stats: { health: 8, defense: 45, strength: 10 }, touhou: '星熊勇仪' },
    oni_boots:      { name: '鬼族臑当', type: 'armor', cls: '靴子', set: 'oni', rarity: 3, stats: { health: 4, defense: 25, strength: 5 }, touhou: '星熊勇仪' },
    scarlet_maid_helmet:     { name: '女仆头饰', type: 'armor', cls: '头盔', set: 'scarlet_maid', rarity: 3, stats: { health: 4, defense: 20, intelligence: 30 }, touhou: '十六夜咲夜' },
    scarlet_maid_chestplate: { name: '红魔馆女仆装', type: 'armor', cls: '胸甲', set: 'scarlet_maid', rarity: 3, stats: { health: 8, defense: 40, crit_damage: 15 }, touhou: '十六夜咲夜' },
    scarlet_maid_leggings:   { name: '女仆长裙', type: 'armor', cls: '护腿', set: 'scarlet_maid', rarity: 3, stats: { health: 6, defense: 30, crit_damage: 10 }, touhou: '十六夜咲夜' },
    scarlet_maid_boots:      { name: '女仆皮鞋', type: 'armor', cls: '靴子', set: 'scarlet_maid', rarity: 3, stats: { health: 3, defense: 15, speed: 8 }, touhou: '十六夜咲夜' },
    hakurei_helmet:     { name: '博丽大蝴蝶结', type: 'armor', cls: '头盔', set: 'hakurei', rarity: 4, stats: { health: 6, defense: 30, intelligence: 80 }, touhou: '博丽灵梦' },
    hakurei_chestplate: { name: '博丽巫女服',   type: 'armor', cls: '胸甲', set: 'hakurei', rarity: 4, stats: { health: 12, defense: 60, intelligence: 100 }, touhou: '博丽灵梦' },
    hakurei_leggings:   { name: '博丽红袴',     type: 'armor', cls: '护腿', set: 'hakurei', rarity: 4, stats: { health: 10, defense: 45, intelligence: 60 }, touhou: '博丽灵梦' },
    hakurei_boots:      { name: '博丽足袋',     type: 'armor', cls: '靴子', set: 'hakurei', rarity: 4, stats: { health: 5, defense: 25, intelligence: 40, speed: 5 }, touhou: '博丽灵梦' },
    knight_helmet:     { name: '星辰骑士头盔', type: 'armor', cls: '头盔', set: 'knight', rarity: 2, stats: { health: 5, defense: 25 } },
    knight_chestplate: { name: '星辰骑士胸甲', type: 'armor', cls: '胸甲', set: 'knight', rarity: 2, stats: { health: 10, defense: 50 } },
    knight_leggings:   { name: '星辰骑士护腿', type: 'armor', cls: '护腿', set: 'knight', rarity: 2, stats: { health: 8, defense: 40 } },
    knight_boots:      { name: '星辰骑士靴子', type: 'armor', cls: '靴子', set: 'knight', rarity: 2, stats: { health: 4, defense: 20 } }
  }
  // 新注册的物品（knight_* 和 shadow_blade 第二阶段已注册）
  SB.GEAR_NEW_ITEMS = Object.keys(SB.GEAR).filter(k => k.indexOf('knight_') !== 0 && k !== 'shadow_blade')

  // ---------- 随机词条（掉落时随机，数值随稀有度提高）----------
  SB.AFFIXES = {
    weapon: [['锋锐', { crit_damage: [5, 15] }], ['狂暴', { strength: [4, 12] }], ['精准', { crit_chance: [2, 6] }],
             ['灵慧', { intelligence: [10, 40] }], ['寻宝', { magic_find: [2, 6] }], ['迅疾', { speed: [2, 6] }]],
    armor:  [['坚韧', { defense: [5, 20] }], ['强健', { health: [2, 6] }], ['灵慧', { intelligence: [10, 40] }],
             ['轻盈', { speed: [2, 6] }], ['幸运', { magic_find: [2, 6] }], ['锐利', { crit_damage: [3, 10] }]],
    tool:   [['富矿', { mining_fortune: [5, 20] }], ['坚固', { defense: [3, 10] }], ['寻宝', { magic_find: [2, 6] }]]
  }
  SB.AFFIX_COUNT = [0, 1, 1, 2, 3, 3] // 按稀有度

  // ---------- 附魔 ----------
  // per: 每级效果；types: 可用于的装备类型
  SB.ENCHANTS = {
    sharpness:  { name: '锋利',   max: 5, types: ['weapon'], per: { dmg_pct: 5 } },
    critical:   { name: '暴击',   max: 5, types: ['weapon'], per: { crit_damage: 8 } },
    lifesteal:  { name: '吸血',   max: 3, types: ['weapon'], per: { lifesteal: 0.4 } },
    first_strike:{ name: '先手',  max: 3, types: ['weapon'], per: { first_strike: 25 } },
    looting:    { name: '寻宝',   max: 3, types: ['weapon', 'tool'], per: { magic_find: 2 } },
    protection: { name: '保护',   max: 5, types: ['armor'], per: { defense: 4 } },
    growth:     { name: '成长',   max: 5, types: ['armor'], per: { health: 2 } },
    wisdom:     { name: '灵智',   max: 5, types: ['armor', 'weapon'], per: { intelligence: 10 } },
    fortune:    { name: '时运',   max: 4, types: ['tool'], per: { mining_fortune: 10 } },
    harvesting: { name: '丰收',   max: 4, types: ['armor', 'tool'], per: { farming_fortune: 8 } }
  }

  // ---------- 宝石 ----------
  SB.GEMS = {
    ruby:     { name: '红玉', stat: 'strength',       values: [2, 5, 10] },
    sapphire: { name: '蓝宝石', stat: 'intelligence', values: [5, 12, 25] },
    jade:     { name: '翡翠', stat: 'health',         values: [1, 3, 6] },
    amethyst: { name: '紫晶', stat: 'defense',        values: [4, 10, 20] },
    onyx:     { name: '黑曜', stat: 'crit_damage',    values: [3, 7, 14] },
    amber:    { name: '琥珀', stat: 'mining_fortune', values: [6, 15, 30] }
  }
  SB.GEM_QUALITIES = ['粗糙', '精致', '完美']

  // ---------- 养成费用 ----------
  SB.STAR_COST = function (n) { return { essence: 10 * n * n, coins: 500 * n } } // 升到第 n 星
  SB.MAX_STARS = 5
  SB.HPB_MAX = 10
  SB.ENCHANT_APPLY_COST = 100 // 每级

  // ---------- 掉落池：[底子, 权重, 最低怪物等级] ----------
  SB.LOOT_ZONES = {
    'sakura:mine': { chance: 0.06, pool: [
      ['bronze_sword', 30, 1], ['miner_helmet', 20, 1], ['miner_chestplate', 15, 1], ['miner_leggings', 15, 1], ['miner_boots', 20, 1],
      ['iron_dao', 18, 5], ['star_meteor', 8, 9], ['oni_helmet', 4, 12], ['oni_chestplate', 2, 13], ['oni_leggings', 3, 12], ['oni_boots', 4, 12],
      ['muramasa', 1.5, 14], ['oni_gourd', 1, 15], ['nitori_drill', 1, 13] ] },
    'sakura:den': { chance: 0.05, pool: [
      ['bronze_sword', 25, 1], ['iron_dao', 20, 3], ['tengu_helmet', 8, 6], ['tengu_chestplate', 5, 7], ['tengu_leggings', 6, 6], ['tengu_boots', 8, 6],
      ['hakurou', 3, 10], ['star_meteor', 6, 10] ] },
    'sakura:forest': { chance: 0.04, pool: [
      ['bokken', 30, 1], ['sakura_miko_helmet', 10, 1], ['sakura_miko_chestplate', 6, 1], ['sakura_miko_leggings', 8, 1], ['sakura_miko_boots', 10, 1] ] }
  }
  SB.BOOK_DROP_CHANCE = 0.015
  SB.ESSENCE_DROP_CHANCE = 0.12
  SB.RECOMB_DROP_CHANCE = 0.002

  // ---------- 通行证 ----------
  SB.PASSES = {
    mine: { name: '星辉矿洞通行证', cost: 1000 },
    deepmine: { name: '深层矿洞通行证', cost: 15000 }
  }
  SB.WARPS.farm.req = null
  SB.WARPS.mine.req = null
  SB.WARPS.mine.pass = 'mine'
  SB.WARPS.deepmine = { name: '深层矿洞', req: ['mining', 5], pass: 'deepmine', dim: 'sakura:mine', pos: [0.5, -39, 0.5] }

  // 地牢掉落加入东方装备（gear: 前缀表示随机生成的装备）
  SB.DUNGEON_LOOT[0] = SB.DUNGEON_LOOT[0].concat([['gear:knight_helmet', 1, 6], ['gear:knight_boots', 1, 6], ['gear:hakurou', 1, 2]])
  SB.DUNGEON_LOOT[1] = SB.DUNGEON_LOOT[1].concat([['gear:gohei', 1, 4], ['gear:scarlet_maid_helmet', 1, 3], ['gear:scarlet_maid_boots', 1, 3], ['kubejs:sb_hpb', 1, 6]])
  SB.DUNGEON_LOOT[2] = SB.DUNGEON_LOOT[2].concat([['gear:silver_knife', 1, 4], ['gear:eirin_medicine', 1, 2], ['gear:scarlet_maid_chestplate', 1, 3], ['gear:scarlet_maid_leggings', 1, 3], ['kubejs:sb_hpb', 2, 6]])
  SB.DUNGEON_LOOT[3] = SB.DUNGEON_LOOT[3].concat([['gear:hakkero', 1, 3], ['gear:muramasa', 1, 3], ['gear:hakurei_helmet', 1, 2], ['gear:hakurei_boots', 1, 2], ['kubejs:sb_recomb', 1, 2], ['kubejs:sb_hpb', 3, 6]])
  SB.DUNGEON_LOOT[4] = SB.DUNGEON_LOOT[4].concat([['gear:roukan', 1, 2], ['gear:hakurei_chestplate', 1, 2], ['gear:hakurei_leggings', 1, 2], ['kubejs:sb_recomb', 1, 3], ['kubejs:sb_hpb', 5, 6]])
  // 原本直接给的骑士装改成随机生成
  SB.DUNGEON_LOOT.forEach(pool => pool.forEach(e => {
    if (/^kubejs:(knight_|shadow_blade)/.test(e[0])) e[0] = 'gear:' + e[0].substring(7)
  }))

  // ---------- 商店新增 ----------
  SB.SHOPS.weapon.items = [['gear:bokken', 1, 100], ['gear:bronze_sword', 1, 600], ['minecraft:bow', 1, 200], ['minecraft:arrow', 32, 64],
    ['minecraft:shield', 1, 150], ['gear:miner_helmet', 1, 300], ['gear:miner_chestplate', 1, 500], ['gear:miner_leggings', 1, 450], ['gear:miner_boots', 1, 250]]
  SB.SHOPS.farm.items.push(['gear:sakura_miko_helmet', 1, 800], ['gear:sakura_miko_chestplate', 1, 1500], ['gear:sakura_miko_leggings', 1, 1200], ['gear:sakura_miko_boots', 1, 800])
  SB.SHOPS.accessories.items.push(['book:sharpness:1', 1, 800], ['book:protection:1', 1, 800], ['book:growth:1', 1, 800], ['book:wisdom:1', 1, 1000],
    ['book:fortune:1', 1, 1200], ['book:harvesting:1', 1, 1200], ['kubejs:sb_hpb', 1, 5000], ['kubejs:sb_recomb', 1, 100000])
  SB.SHOPS.mining.items.push(['kubejs:gem_amber_1', 1, 400])
})()
