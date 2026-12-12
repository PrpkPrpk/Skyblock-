// priority: 99
// 樱空物语 —— 第二阶段配置：钓鱼、宠物、饰品、重铸、讨伐、副本、交易
// 数值都可以在这里调整。

(function () {
  let SB = global.SB

  // ---------- 新技能 ----------
  SB.SKILLS.fishing = { name: '钓鱼', icon: '🎣', color: 'aqua', stat: 'sea_chance', per: 0.2, statName: '🌊 海怪几率%' }
  SB.SKILLS.dungeoneering = { name: '地下城', icon: '☠', color: 'dark_red', stat: 'dungeon', per: 1, statName: '☠ 副本内力量/防御' }

  // ---------- 钓鱼收集 ----------
  SB.COLLECTIONS.cod =        { cat: 'fishing', name: '鳕鱼',   item: 'minecraft:cod',        tex: 'minecraft:item/cod',        price: 2, tool: 'minecraft:fishing_rod' }
  SB.COLLECTIONS.salmon =     { cat: 'fishing', name: '鲑鱼',   item: 'minecraft:salmon',     tex: 'minecraft:item/salmon',     price: 3, tool: 'minecraft:fishing_rod' }
  SB.COLLECTIONS.pufferfish = { cat: 'fishing', name: '河豚',   item: 'minecraft:pufferfish', tex: 'minecraft:item/pufferfish', price: 5, tool: 'minecraft:fishing_rod' }

  SB.FISHING = {
    xp: 8,           // 每次上钩的钓鱼经验
    treasureXp: 15,  // 钓到宝藏类物品
    baseSeaChance: 5, // 基础海怪几率 %
    // 海怪：按钓鱼等级解锁 [实体, 名字, 需要等级, 生命, 攻击, 战斗+钓鱼经验, 权重]
    creatures: [
      ['minecraft:drowned', '溺水的水手', 0, 40, 5, 20, 60],
      ['minecraft:guardian', '深海守卫', 5, 60, 7, 40, 30],
      ['minecraft:elder_guardian', '远古海神·涅瑞丝', 15, 300, 10, 200, 5]
    ],
    pearlLevel: 10,     // 达到这个钓鱼等级后才能钓到海之珍珠
    pearlChance: 0.01
  }

  // ---------- 属性名称 ----------
  SB.STAT_NAMES = {
    health: '❤ 生命', defense: '❈ 防御', strength: '❁ 力量', crit_chance: '☣ 暴击率',
    crit_damage: '☠ 暴击伤害', speed: '✦ 速度', sea_chance: '🌊 海怪几率'
  }

  // ---------- 宠物 ----------
  // 每级属性 = per × 等级 × 稀有度倍率；宠物获得对应技能经验的 50%，其他技能 10%
  SB.PET_RARITIES = [
    { key: 'common', name: '普通', color: 'white', mult: 1, upgrade: 0 },
    { key: 'uncommon', name: '优秀', color: 'green', mult: 1.25, upgrade: 5000 },
    { key: 'rare', name: '稀有', color: 'blue', mult: 1.5, upgrade: 20000 },
    { key: 'epic', name: '史诗', color: 'dark_purple', mult: 2, upgrade: 80000 },
    { key: 'legendary', name: '传说', color: 'gold', mult: 2.5, upgrade: 300000 }
  ]
  SB.PET_MAX_LEVEL = 50
  SB.petXpForLevel = function (lv) { return Math.round(30 * Math.pow(lv, 1.6)) }
  SB.PETS = {
    sakura_rabbit: { name: '樱兔',     skill: 'farming',  stats: { health: 0.3 },                       price: 3000 },
    rock_cat:      { name: '岩猫',     skill: 'mining',   stats: { defense: 0.5 },                      price: 3000 },
    spirit_fox:    { name: '狐灵',     skill: 'foraging', stats: { strength: 0.4 },                     price: 3000 },
    night_crow:    { name: '夜鸦',     skill: 'combat',   stats: { crit_damage: 1 },                    price: 3000 },
    star_dolphin:  { name: '星海豚',   skill: 'fishing',  stats: { sea_chance: 0.1, health: 0.1 },      price: 3000 },
    maid_spirit:   { name: '女仆精灵', skill: 'dungeoneering', stats: { strength: 0.2, defense: 0.2, crit_chance: 0.1 }, price: 0 }
  }

  // ---------- 饰品（放在背包任意位置即生效，同种只算一个）----------
  SB.ACCESSORIES = {
    sakura_hairpin: { name: '樱花发卡',   rarity: 'common',    stats: { health: 2 },                        price: 2000 },
    star_pendant:   { name: '星之吊坠',   rarity: 'uncommon',  stats: { crit_chance: 3 },                   price: 5000 },
    maid_ribbon:    { name: '女仆缎带',   rarity: 'uncommon',  stats: { defense: 5 },                       price: 5000 },
    rotting_heart:  { name: '腐心护符',   rarity: 'rare',      stats: { strength: 5 } },
    silk_charm:     { name: '蛛丝护符',   rarity: 'rare',      stats: { speed: 5, crit_chance: 1 } },
    bone_crown:     { name: '君王骨冠',   rarity: 'rare',      stats: { crit_damage: 10 } },
    dungeon_medal:  { name: '地牢勋章',   rarity: 'epic',      stats: { strength: 3, defense: 3 } },
    moonlight_ring: { name: '月光戒指',   rarity: 'epic',      stats: { health: 4, crit_chance: 2, crit_damage: 5 } },
    sea_pearl:      { name: '海之珍珠',   rarity: 'rare',      stats: { sea_chance: 3, health: 2 } }
  }

  // ---------- 重铸（主城铁匠）----------
  SB.REFORGES = {
    weapon: [
      { name: '锋锐', stats: { crit_damage: 10 } },
      { name: '勇者', stats: { strength: 6 } },
      { name: '辛辣', stats: { crit_damage: 15, crit_chance: 1 } },
      { name: '猛烈', stats: { strength: 4, crit_damage: 8 } },
      { name: '传说', stats: { strength: 8, crit_chance: 3, crit_damage: 8 } }
    ],
    armor: [
      { name: '坚固', stats: { defense: 6 } },
      { name: '迅捷', stats: { speed: 3 } },
      { name: '清纯', stats: { health: 2, defense: 2, crit_chance: 1 } },
      { name: '魔导', stats: { strength: 3, crit_damage: 4 } }
    ],
    cost: 250,          // 普通装备
    costRare: 1000      // 钻石 / 下界合金 / 自定义装备
  }

  // ---------- 讨伐（Slayer）----------
  SB.SLAYER_LEVELS = [5, 15, 50, 150, 400, 1000, 2500, 6000, 15000]
  SB.SLAYER_TIERS = [
    { cost: 200,   need: 100,  hp: 120,  dmg: 6,  res: 0, xp: 5,   coins: 300,   drops: [0, 1], reqLevel: 0 },
    { cost: 1000,  need: 300,  hp: 400,  dmg: 9,  res: 0, xp: 25,  coins: 1500,  drops: [1, 2], reqLevel: 1 },
    { cost: 5000,  need: 800,  hp: 800,  dmg: 13, res: 1, xp: 100, coins: 6000,  drops: [1, 4], reqLevel: 3 },
    { cost: 20000, need: 2000, hp: 1024, dmg: 18, res: 2, xp: 500, coins: 25000, drops: [3, 8], reqLevel: 5 }
  ]
  SB.SLAYERS = {
    zombie:   { name: '腐尸之主·艾琳',     mobs: ['minecraft:zombie', 'minecraft:husk', 'minecraft:drowned', 'minecraft:zombie_villager'],
                boss: 'minecraft:zombie',   drop: 'kubejs:slayer_rot_core',   accessory: 'rotting_heart', perLevel: { health: 2 },     levelName: '❤ 生命 +2' },
    spider:   { name: '千丝蛛后·阿拉克涅', mobs: ['minecraft:spider', 'minecraft:cave_spider'],
                boss: 'minecraft:spider',   drop: 'kubejs:slayer_silk',       accessory: 'silk_charm',    perLevel: { crit_chance: 1 }, levelName: '☣ 暴击率 +1%' },
    skeleton: { name: '骸骨君王·罗莎',     mobs: ['minecraft:skeleton', 'minecraft:stray'],
                boss: 'minecraft:skeleton', drop: 'kubejs:slayer_bone_shard', accessory: 'bone_crown',    perLevel: { crit_damage: 2 }, levelName: '☠ 暴击伤害 +2%' }
  }
  SB.SLAYER_BOSS_TIME = 180 // Boss 出现后限时（秒）

  // ---------- 副本 ----------
  SB.DUNGEON_CLASSES = {
    berserk: { name: '剑士', desc: '力量 +20', stats: { strength: 20 }, kit: [['minecraft:iron_sword', 1]] },
    archer:  { name: '弓手', desc: '暴击伤害 +30%', stats: { crit_damage: 30 }, kit: [['minecraft:bow', 1], ['minecraft:arrow', 64]] },
    mage:    { name: '法师', desc: '星辉法杖：右键发射火球', stats: { crit_chance: 5 }, kit: [['kubejs:starlight_staff', 1]] },
    healer:  { name: '治疗', desc: '每 5 秒为 12 格内队友回血', stats: { health: 6 }, kit: [['minecraft:golden_apple', 2]] },
    tank:    { name: '坦克', desc: '防御 +40', stats: { defense: 40 }, kit: [['minecraft:shield', 1]] }
  }
  SB.FLOORS = [
    { name: 'F1 樱冢回廊', rooms: 5, mobLv: 5,  mobs: ['minecraft:zombie', 'minecraft:skeleton'],
      wall: 'minecraft:stone_bricks', floor: 'minecraft:polished_deepslate',
      boss: { type: 'minecraft:skeleton', name: '骷髅骑士·芙蕾', hp: 300, dmg: 8, res: 0 }, req: ['combat', 3], xp: 60, coins: 800 },
    { name: 'F2 幽影书库', rooms: 6, mobLv: 8,  mobs: ['minecraft:zombie', 'minecraft:skeleton', 'minecraft:spider'],
      wall: 'minecraft:bookshelf', floor: 'minecraft:dark_oak_planks',
      boss: { type: 'minecraft:witch', name: '幽魂魔女·莉莉丝', hp: 400, dmg: 6, res: 0 }, req: null, xp: 120, coins: 1600 },
    { name: 'F3 蛛网地宫', rooms: 7, mobLv: 12, mobs: ['minecraft:spider', 'minecraft:cave_spider', 'minecraft:skeleton'],
      wall: 'minecraft:mossy_stone_bricks', floor: 'minecraft:moss_block',
      boss: { type: 'minecraft:spider', name: '蛛之女王·维塔', hp: 600, dmg: 12, res: 1 }, req: null, xp: 250, coins: 3200 },
    { name: 'F4 亡灵祭坛', rooms: 8, mobLv: 16, mobs: ['minecraft:zombie', 'minecraft:skeleton', 'minecraft:wither_skeleton'],
      wall: 'minecraft:polished_blackstone_bricks', floor: 'minecraft:crimson_planks',
      boss: { type: 'minecraft:ravager', name: '狂兽·格拉', hp: 800, dmg: 14, res: 1 }, req: null, xp: 500, coins: 6000 },
    { name: 'F5 凋零王座', rooms: 9, mobLv: 22, mobs: ['minecraft:wither_skeleton', 'minecraft:skeleton', 'minecraft:blaze'],
      wall: 'minecraft:nether_bricks', floor: 'minecraft:blackstone',
      boss: { type: 'minecraft:wither_skeleton', name: '凋零之影·诺瓦', hp: 1024, dmg: 18, res: 2 }, req: null, xp: 1000, coins: 12000 }
  ]
  // 评分宝箱：按楼层的掉落池 [物品, 数量, 权重]
  SB.DUNGEON_LOOT = [
    [['kubejs:star_fragment', 3, 30], ['kubejs:knight_helmet', 1, 8], ['kubejs:knight_boots', 1, 8], ['kubejs:pet_maid_spirit_common', 1, 3], ['kubejs:enchanted_bone', 2, 20]],
    [['kubejs:star_fragment', 5, 30], ['kubejs:knight_chestplate', 1, 6], ['kubejs:knight_leggings', 1, 6], ['kubejs:pet_maid_spirit_uncommon', 1, 3], ['kubejs:enchanted_string', 2, 20]],
    [['kubejs:star_fragment', 8, 30], ['kubejs:acc_dungeon_medal', 1, 5], ['kubejs:knight_sword', 1, 6], ['kubejs:pet_maid_spirit_rare', 1, 3], ['kubejs:enchanted_diamond', 1, 15]],
    [['kubejs:star_fragment', 12, 30], ['kubejs:acc_dungeon_medal', 1, 6], ['kubejs:shadow_blade', 1, 3], ['kubejs:pet_maid_spirit_epic', 1, 2], ['kubejs:enchanted_gold', 3, 15]],
    [['kubejs:star_fragment', 20, 30], ['kubejs:acc_moonlight_ring', 1, 4], ['kubejs:shadow_blade', 1, 5], ['kubejs:pet_maid_spirit_legendary', 1, 1], ['minecraft:nether_star', 1, 3]]
  ]

  // ---------- 交易 ----------
  SB.BAZAAR_MARKUP = 4        // 交易所买入价 = 出售价 × 4
  SB.AH_FEE = 0.01            // 拍卖行上架手续费
  SB.AH_DURATION_HOURS = 48

  // ---------- 新商店 ----------
  SB.SHOPS.pets = { name: '宠物店·Momo', items: [] }
  Object.keys(SB.PETS).forEach(k => {
    if (SB.PETS[k].price > 0) SB.SHOPS.pets.items.push(['kubejs:pet_' + k + '_common', 1, SB.PETS[k].price])
  })
  SB.SHOPS.accessories = { name: '饰品屋·琉璃', items: [] }
  Object.keys(SB.ACCESSORIES).forEach(k => {
    if (SB.ACCESSORIES[k].price) SB.SHOPS.accessories.items.push(['kubejs:acc_' + k, 1, SB.ACCESSORIES[k].price])
  })
  SB.SHOPS.fishing = { name: '渔具店·汐', items: [
    ['minecraft:fishing_rod', 1, 50], ['minecraft:cod', 4, 20], ['minecraft:water_bucket', 1, 60] ] }

  SB.REGIONS['sakura:dungeon'] = '地牢'
})()
