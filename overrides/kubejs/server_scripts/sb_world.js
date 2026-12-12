// 樱空物语 —— 区域：传送、首次建造、公共区域保护、作物再生

(function () {
  let SB = global.SB
  let L = global.SBL

  function run(server, c) { return server.runCommandSilent(c) }

  function inDim(dim, c) { return 'execute in ' + dim + ' run ' + c }

  // ---------- 主城 ----------
  function buildHub(server) {
    let D = 'sakura:hub'
    let f = function (a, b) { run(server, inDim(D, 'fill ' + a + ' ' + b)) }
    let s = function (a, b) { run(server, inDim(D, 'setblock ' + a + ' ' + b)) }
    f('-26 58 -26 26 62 26', 'minecraft:stone')
    f('-26 63 -26 26 63 26', 'minecraft:cherry_planks')
    f('-26 63 -2 26 63 2', 'minecraft:white_concrete')
    f('-2 63 -26 2 63 26', 'minecraft:white_concrete')
    f('-26 63 -26 26 63 -26', 'minecraft:pink_concrete')
    f('-26 63 26 26 63 26', 'minecraft:pink_concrete')
    f('-26 63 -26 -26 63 26', 'minecraft:pink_concrete')
    f('26 63 -26 26 63 26', 'minecraft:pink_concrete')
    f('-26 64 -26 26 64 -26', 'minecraft:cherry_fence')
    f('-26 64 26 26 64 26', 'minecraft:cherry_fence')
    f('-26 64 -26 -26 64 26', 'minecraft:cherry_fence')
    f('26 64 -26 26 64 26', 'minecraft:cherry_fence')
    // 中央喷泉
    f('-3 63 -3 3 64 3', 'minecraft:quartz_block')
    f('-2 64 -2 2 64 2', 'minecraft:water')
    s('0 65 0', 'minecraft:quartz_pillar')
    s('0 66 0', 'minecraft:sea_lantern')
    // 四角樱花树
    ;[[-20, -20], [20, -20], [-20, 20], [20, 20]].forEach(c => {
      f((c[0] - 2) + ' 63 ' + (c[1] - 2) + ' ' + (c[0] + 2) + ' 63 ' + (c[1] + 2), 'minecraft:grass_block')
      run(server, inDim(D, 'place feature minecraft:cherry ' + c[0] + ' 64 ' + c[1]))
    })
    // 灯笼
    for (let i = -24; i <= 24; i += 8) {
      s(i + ' 65 -26', 'minecraft:lantern')
      s(i + ' 65 26', 'minecraft:lantern')
      s('-26 65 ' + i, 'minecraft:lantern')
      s('26 65 ' + i, 'minecraft:lantern')
    }
    // 回岛传送阵
    s('0 64 -22', 'kubejs:hub_gate')
    run(server, inDim(D, 'summon minecraft:text_display 0.5 66.2 -21.5 {billboard:"center",text:\'{"text":"✿ 回到我的岛屿 ✿","color":"light_purple"}\'}'))
    run(server, inDim(D, 'summon minecraft:text_display 0.5 68 0.5 {billboard:"center",text:\'{"text":"樱之主城","color":"light_purple","bold":true}\'}'))

    decorateHub(server)
    spawnAllStalls(server)
    server.persistentData.putInt('sb_hub_v', 3)
  }

  // 主城 NPC：[x, z, 标签, 名字, 车万女仆模型]
  let ALL_NPCS = [
    [-12, -8, 'farm', '农具店·小樱', 'minoriko_aki'],
    [-12, 8, 'builder', '建材屋·雏', 'kawasiro_nitori'],
    [12, -8, 'mining', '矿具店·铃', 'hoshiguma_yugi'],
    [12, 8, 'weapon', '武器屋·千夜', 'konpaku_youmu'],
    [-8, 16, 'sweets', '甜品屋·糖糖', 'mystia_lorelei'],
    [8, 16, 'bank', '银行·诗织', 'yakumo_ran'],
    [0, 20, 'warp', '传送使·星乃', 'yukari_yakumo'],
    [8, -16, 'sell', '收购商·奈奈', 'nazrin'],
    [-20, 0, 'pets', '宠物店·Momo', 'chen'],
    [20, 0, 'smith', '铁匠·锻', 'tatara_kogasa'],
    [-8, -16, 'slayer', '讨伐者·茜', 'fujiwara_no_mokou'],
    [-20, 10, 'dungeon', '地牢引导人·夜', 'rumia'],
    [20, 10, 'auction', '拍卖行·艾达', 'izayoi_sakuya'],
    [20, -10, 'bazaar', '交易所·商会', 'tewi_inaba'],
    [-20, -10, 'accessories', '饰品屋·琉璃', 'alice_margatroid'],
    [0, -14, 'fishing', '渔具店·汐', 'murasa_minamitsu']
  ]

  function spawnAllStalls(server) {
    ALL_NPCS.forEach(n => makeStall(server, n[0], n[1], n[2], n[3], n[4]))
  }

  // ---------- NPC 自动补位：有人在主城时每 5 秒检查一次，缺哪个补哪个 ----------
  let LivingEntity = Java.loadClass('net.minecraft.world.entity.LivingEntity')
  let AABB = Java.loadClass('net.minecraft.world.phys.AABB')
  let npcFails = {}
  function summonNpc(server, n, useVillager) {
    let x = n[0], z = n[1]
    let yaw = Math.round(Math.atan2(x, -z) * 180 / Math.PI)
    let common = 'NoAI:1b,Invulnerable:1b,Silent:1b,PersistenceRequired:1b,CustomNameVisible:1b,Rotation:[' + yaw + 'f,0f],' +
      'CustomName:\'{"text":"' + n[3] + '","color":"light_purple"}\',Tags:["sb_npc","sb_npc_' + n[2] + '"]'
    let cmd = useVillager
      ? 'summon minecraft:villager ' + (x + 0.5) + ' 64 ' + (z + 0.5) + ' {' + common + ',VillagerData:{profession:"minecraft:nitwit",level:5,type:"minecraft:plains"}}'
      : 'summon touhou_little_maid:maid ' + (x + 0.5) + ' 64 ' + (z + 0.5) + ' {' + common + ',ModelId:"touhou_little_maid:' + n[4] + '"}'
    return run(server, inDim('sakura:hub', cmd))
  }
  function checkNpcs(server) {
    let level = server.getLevel('sakura:hub')
    if (!level) return
    let have = {}
    level.getEntitiesOfClass(LivingEntity, new AABB(-40, 50, -40, 40, 90, 40)).forEach(e => {
      e.tags.forEach(t => { t = String(t); if (t.indexOf('sb_npc_') === 0) have[t.substring(7)] = true })
    })
    ALL_NPCS.forEach(n => {
      if (have[n[2]]) return
      let fails = npcFails[n[2]] || 0
      let r = summonNpc(server, n, fails >= 2)
      if (!r) {
        npcFails[n[2]] = fails + 1
        console.log('[樱空物语] 召唤 NPC 失败：' + n[3] + '（第 ' + (fails + 1) + ' 次）' + (fails >= 2 ? '，已改用村民' : ''))
      } else if (fails >= 2) {
        console.log('[樱空物语] 车万女仆模型召唤不成功，' + n[3] + ' 改用村民代替')
      }
    })
  }
  ServerEvents.tick(event => {
    let server = event.server
    if (server.tickCount % 100 !== 50) return
    if (!server.persistentData.getBoolean('sb_built_hub')) return
    let anyone = false
    server.players.forEach(p => { if (String(p.level.dimension) === 'sakura:hub') anyone = true })
    if (anyone) checkNpcs(server)
  })

  // 摊位：樱木柱 + 粉白条纹顶棚 + 吊灯，NPC 是车万女仆的二次元模型
  function makeStall(server, x, z, tag, title, model) {
    let D = 'sakura:hub'
    let f = function (a, b) { run(server, inDim(D, 'fill ' + a + ' ' + b)) }
    f((x - 2) + ' 67 ' + (z - 2) + ' ' + (x + 2) + ' 67 ' + (z + 2), 'minecraft:pink_wool')
    for (let i = -2; i <= 2; i += 2) f((x + i) + ' 67 ' + (z - 2) + ' ' + (x + i) + ' 67 ' + (z + 2), 'minecraft:white_wool')
    f((x - 1) + ' 68 ' + (z - 1) + ' ' + (x + 1) + ' 68 ' + (z + 1), 'minecraft:pink_wool')
    ;[[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(o => {
      f((x + o[0]) + ' 64 ' + (z + o[1]) + ' ' + (x + o[0]) + ' 66 ' + (z + o[1]), 'minecraft:cherry_fence')
    })
    run(server, inDim(D, 'setblock ' + x + ' 66 ' + z + ' minecraft:lantern[hanging=true]'))
    // 面朝主城中心
    let yaw = Math.round(Math.atan2(x, -z) * 180 / Math.PI)
    run(server, inDim(D, 'summon touhou_little_maid:maid ' + (x + 0.5) + ' 64 ' + (z + 0.5) +
      ' {NoAI:1b,Invulnerable:1b,Silent:1b,PersistenceRequired:1b,CustomNameVisible:1b,Rotation:[' + yaw + 'f,0f],' +
      'ModelId:"touhou_little_maid:' + model + '",' +
      'CustomName:\'{"text":"' + title + '","color":"light_purple"}\',Tags:["sb_npc","sb_npc_' + tag + '"]}'))
  }

  // ---------- 主城美化（第三版）----------
  function decorateHub(server) {
    let D = 'sakura:hub'
    let f = function (a, b) { run(server, inDim(D, 'fill ' + a + ' ' + b)) }
    let s = function (a, b) { run(server, inDim(D, 'setblock ' + a + ' ' + b)) }
    // 浮空岛底座：越往下越窄
    for (let i = 0; i < 9; i++) {
      let r = 34 - i * 4
      f((-r) + ' ' + (62 - i) + ' ' + (-r) + ' ' + r + ' ' + (62 - i) + ' ' + r, i < 2 ? 'minecraft:dirt' : (i < 5 ? 'minecraft:stone' : 'minecraft:deepslate'))
    }
    // 外圈花园
    f('-34 63 -34 34 63 34', 'minecraft:grass_block')
    f('-34 64 -34 34 64 -34', 'minecraft:cherry_leaves[persistent=true]')
    f('-34 64 34 34 64 34', 'minecraft:cherry_leaves[persistent=true]')
    f('-34 64 -34 -34 64 34', 'minecraft:cherry_leaves[persistent=true]')
    f('34 64 -34 34 64 34', 'minecraft:cherry_leaves[persistent=true]')
    // 广场地面：樱木 + 石英十字大道 + 粉色描边
    f('-26 63 -26 26 63 26', 'minecraft:cherry_planks')
    f('-34 63 -3 34 63 3', 'minecraft:smooth_quartz')
    f('-3 63 -34 3 63 34', 'minecraft:smooth_quartz')
    ;['-34 63 -4 34 63 -4', '-34 63 4 34 63 4', '-4 63 -34 -4 63 34', '4 63 -34 4 63 34'].forEach(l => f(l, 'minecraft:pink_concrete'))
    f('-26 63 -26 26 63 -26', 'minecraft:pink_glazed_terracotta')
    f('-26 63 26 26 63 26', 'minecraft:pink_glazed_terracotta')
    f('-26 63 -26 -26 63 26', 'minecraft:pink_glazed_terracotta')
    f('26 63 -26 26 63 26', 'minecraft:pink_glazed_terracotta')
    // 围栏开口（四条大道）
    ;['-3 64 -26 3 64 -26', '-3 64 26 3 64 26', '-26 64 -3 -26 64 3', '26 64 -3 26 64 3',
      '-3 64 -34 3 64 -34', '-3 64 34 3 64 34', '-34 64 -3 -34 64 3', '34 64 -3 34 64 3'].forEach(l => f(l, 'minecraft:air'))
    // 樱花树中心喷泉
    run(server, inDim(D, 'kill @e[type=minecraft:text_display,x=0.5,y=68,z=0.5,distance=..2]'))
    f('-2 65 -2 2 66 2', 'minecraft:air')
    f('-6 63 -6 6 63 6', 'minecraft:quartz_bricks')
    f('-6 64 -6 6 64 6', 'minecraft:quartz_bricks')
    f('-5 64 -5 5 64 5', 'minecraft:water')
    ;[[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(c => s(c[0] + ' 63 ' + c[1], 'minecraft:sea_lantern'))
    f('-1 64 -1 1 64 1', 'minecraft:grass_block')
    s('0 65 0', 'minecraft:air')
    run(server, inDim(D, 'place feature minecraft:cherry 0 65 0'))
    run(server, inDim(D, 'summon minecraft:text_display 0.5 76 0.5 {billboard:"center",text:\'{"text":"✿ 樱之主城 ✿","color":"light_purple","bold":true}\'}'))
    // 外圈樱花树
    ;[[30, 14], [-30, 14], [30, -14], [-30, -14], [14, 30], [-14, 30], [14, -30], [-14, -30]].forEach(c => {
      run(server, inDim(D, 'place feature minecraft:cherry ' + c[0] + ' 64 ' + c[1]))
    })
    // 花坛
    let flowers = ['minecraft:pink_tulip', 'minecraft:white_tulip', 'minecraft:allium', 'minecraft:lily_of_the_valley',
      'minecraft:pink_petals[flower_amount=4]', 'minecraft:azure_bluet', 'minecraft:cornflower', 'minecraft:oxeye_daisy']
    for (let i = 0; i < 160; i++) {
      let x = Math.floor(Math.random() * 69) - 34, z = Math.floor(Math.random() * 69) - 34
      if (Math.abs(x) <= 27 && Math.abs(z) <= 27) continue
      if (Math.abs(x) <= 4 || Math.abs(z) <= 4 || Math.abs(x) >= 34 || Math.abs(z) >= 34) continue
      s(x + ' 64 ' + z, flowers[i % flowers.length] + ' keep')
    }
    // 路灯
    ;[-22, -14, 14, 22].forEach(t => {
      ;[[t, 5], [t, -5], [5, t], [-5, t]].forEach(c => {
        f(c[0] + ' 64 ' + c[1] + ' ' + c[0] + ' 65 ' + c[1], 'minecraft:cherry_fence')
        s(c[0] + ' 66 ' + c[1], 'minecraft:lantern')
      })
    })
    // 盆栽
    ;[[-8, -8], [8, -8], [-8, 8], [8, 8]].forEach(c => s(c[0] + ' 64 ' + c[1], 'minecraft:potted_flowering_azalea_bush'))
    // 回岛传送阵前的鸟居
    f('-3 64 -24 -3 68 -24', 'minecraft:red_concrete')
    f('3 64 -24 3 68 -24', 'minecraft:red_concrete')
    f('-3 67 -24 3 67 -24', 'minecraft:red_concrete')
    f('-5 69 -24 5 69 -24', 'minecraft:red_concrete')
    f('-5 70 -24 5 70 -24', 'minecraft:polished_blackstone_slab')
    s('0 64 -22', 'kubejs:hub_gate')
  }

  // ---------- 麦浪原野（农业区）----------
  let G = -60 // 地表草方块高度
  function buildFarm(server) {
    let D = 'sakura:farm'
    let f = function (a, b) { run(server, inDim(D, 'fill ' + a + ' ' + b)) }
    // 田块：[x1,z1,x2,z2,作物方块]
    let plots = [
      [4, -22, 22, -4, 'minecraft:wheat[age=7]'],
      [4, 4, 22, 22, 'minecraft:carrots[age=7]'],
      [-22, 4, -4, 22, 'minecraft:potatoes[age=7]']
    ]
    plots.forEach(pl => {
      f(pl[0] + ' ' + G + ' ' + pl[1] + ' ' + pl[2] + ' ' + G + ' ' + pl[3], 'minecraft:farmland[moisture=7]')
      f(pl[0] + ' ' + (G + 1) + ' ' + pl[1] + ' ' + pl[2] + ' ' + (G + 1) + ' ' + pl[3], pl[4])
      // 每隔 8 行一条水渠，保证整块田都湿润
      for (let mz = pl[1] + 4; mz <= pl[3]; mz += 8) {
        f(pl[0] + ' ' + G + ' ' + mz + ' ' + pl[2] + ' ' + G + ' ' + mz, 'minecraft:water')
        f(pl[0] + ' ' + (G + 1) + ' ' + mz + ' ' + pl[2] + ' ' + (G + 1) + ' ' + mz, 'minecraft:air')
      }
    })
    // 南瓜 / 西瓜 交替行
    for (let z = -22; z <= -4; z += 2) {
      f('-22 ' + (G + 1) + ' ' + z + ' -4 ' + (G + 1) + ' ' + z, z % 4 === 0 ? 'minecraft:pumpkin' : 'minecraft:melon')
    }
    // 甘蔗河道
    f('-30 ' + G + ' -22 -30 ' + G + ' 22', 'minecraft:water')
    f('-29 ' + G + ' -22 -29 ' + G + ' 22', 'minecraft:sand')
    f('-31 ' + G + ' -22 -31 ' + G + ' 22', 'minecraft:sand')
    f('-29 ' + (G + 1) + ' -22 -29 ' + (G + 3) + ' 22', 'minecraft:sugar_cane')
    f('-31 ' + (G + 1) + ' -22 -31 ' + (G + 3) + ' 22', 'minecraft:sugar_cane')
    // 十字小路 + 中心
    f('-32 ' + G + ' -1 32 ' + G + ' 1', 'minecraft:dirt_path')
    f('-1 ' + G + ' -32 1 ' + G + ' 32', 'minecraft:dirt_path')
    run(server, inDim(D, 'setblock 0 ' + (G + 1) + ' 3 kubejs:hub_gate'))
    run(server, inDim(D, 'summon minecraft:text_display 0.5 ' + (G + 3.2) + ' 3.5 {billboard:"center",text:\'{"text":"✿ 回到主城 ✿","color":"light_purple"}\'}'))
    decorateFarm(server)
  }

  // ---------- 星辉矿洞：在岩层里挖出落脚点 ----------
  function buildMine(server) {
    let D = 'sakura:mine'
    run(server, inDim(D, 'fill -4 39 -4 4 44 4 minecraft:air'))
    run(server, inDim(D, 'fill -4 38 -4 4 38 4 minecraft:polished_andesite'))
    run(server, inDim(D, 'setblock 0 39 -4 kubejs:hub_gate'))
    ;[[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(c => {
      run(server, inDim(D, 'setblock ' + c[0] + ' 42 ' + c[1] + ' minecraft:lantern[hanging=false]'))
    })
    run(server, inDim(D, 'summon minecraft:text_display 0.5 41.2 -3.5 {billboard:"center",text:\'{"text":"✿ 回到主城 ✿","color":"light_purple"}\'}'))
    decorateMine(server)
  }

  // ---------- 麦浪原野美化：围栏、谷仓、稻草人、池塘、花 ----------
  function decorateFarm(server) {
    let D = 'sakura:farm'
    let f = function (a, b) { run(server, inDim(D, 'fill ' + a + ' ' + b)) }
    let s = function (a, b) { run(server, inDim(D, 'setblock ' + a + ' ' + b)) }
    let Y = G + 1
    // 每块田一圈栅栏，朝路的一边留门
    let plots = [[4, -22, 22, -4, '小麦田'], [4, 4, 22, 22, '胡萝卜田'], [-22, 4, -4, 22, '马铃薯田'], [-22, -22, -4, -4, '南瓜西瓜田']]
    plots.forEach(pl => {
      let x1 = pl[0] - 1, z1 = pl[1] - 1, x2 = pl[2] + 1, z2 = pl[3] + 1
      f(x1 + ' ' + Y + ' ' + z1 + ' ' + x2 + ' ' + Y + ' ' + z1, 'minecraft:spruce_fence')
      f(x1 + ' ' + Y + ' ' + z2 + ' ' + x2 + ' ' + Y + ' ' + z2, 'minecraft:spruce_fence')
      f(x1 + ' ' + Y + ' ' + z1 + ' ' + x1 + ' ' + Y + ' ' + z2, 'minecraft:spruce_fence')
      f(x2 + ' ' + Y + ' ' + z1 + ' ' + x2 + ' ' + Y + ' ' + z2, 'minecraft:spruce_fence')
      ;[[x1, z1], [x2, z1], [x1, z2], [x2, z2]].forEach(c => s(c[0] + ' ' + (Y + 1) + ' ' + c[1], 'minecraft:lantern'))
      // 门：开在靠近中心大路的那条边的中间
      let mx = Math.round((x1 + x2) / 2), mz = Math.round((z1 + z2) / 2)
      let gx = Math.abs(x1) < Math.abs(x2) ? x1 : x2
      f(gx + ' ' + Y + ' ' + (mz - 1) + ' ' + gx + ' ' + Y + ' ' + (mz + 1), 'minecraft:air')
      run(server, inDim(D, 'summon minecraft:text_display ' + (mx + 0.5) + ' ' + (Y + 3) + ' ' + (mz + 0.5) +
        ' {billboard:"center",text:\'{"text":"' + pl[4] + '","color":"yellow"}\'}'))
    })
    // 稻草人
    ;[[26, -13], [26, 13], [-26, 13]].forEach(c => {
      s(c[0] + ' ' + Y + ' ' + c[1], 'minecraft:spruce_fence')
      s(c[0] + ' ' + (Y + 1) + ' ' + c[1], 'minecraft:hay_block')
      s(c[0] + ' ' + (Y + 2) + ' ' + c[1], 'minecraft:carved_pumpkin[facing=west]')
      s(c[0] + ' ' + (Y + 1) + ' ' + (c[1] - 1), 'minecraft:spruce_fence')
      s(c[0] + ' ' + (Y + 1) + ' ' + (c[1] + 1), 'minecraft:spruce_fence')
    })
    // 红色谷仓
    f('8 ' + Y + ' 28 20 ' + (Y + 5) + ' 38', 'minecraft:red_terracotta')
    f('9 ' + Y + ' 29 19 ' + (Y + 5) + ' 37', 'minecraft:air')
    ;[[8, 28], [20, 28], [8, 38], [20, 38]].forEach(c => f(c[0] + ' ' + Y + ' ' + c[1] + ' ' + c[0] + ' ' + (Y + 5) + ' ' + c[1], 'minecraft:dark_oak_log'))
    f('8 ' + (Y + 5) + ' 28 20 ' + (Y + 5) + ' 38', 'minecraft:white_terracotta')
    for (let i = 0; i < 4; i++) f((7 + i) + ' ' + (Y + 6 + i) + ' 27 ' + (21 - i) + ' ' + (Y + 6 + i) + ' 39', i === 3 ? 'minecraft:dark_oak_planks' : 'minecraft:dark_oak_slab')
    f('13 ' + Y + ' 28 15 ' + (Y + 3) + ' 28', 'minecraft:air')
    f('9 ' + Y + ' 36 19 ' + Y + ' 37', 'minecraft:hay_block')
    s('14 ' + (Y + 4) + ' 33', 'minecraft:lantern[hanging=true]')
    ;['cow', 'cow', 'sheep', 'sheep', 'chicken', 'chicken', 'chicken', 'pig'].forEach((m, i) => {
      run(server, inDim(D, 'summon minecraft:' + m + ' ' + (10 + i) + ' ' + Y + ' 32 {PersistenceRequired:1b}'))
    })
    run(server, inDim(D, 'summon minecraft:text_display 14.5 ' + (Y + 11) + ' 27.5 {billboard:"center",text:\'{"text":"✿ 樱之谷仓 ✿","color":"gold","bold":true}\'}'))
    // 池塘 + 睡莲
    f('-20 ' + G + ' -34 -10 ' + G + ' -28', 'minecraft:water')
    f('-21 ' + G + ' -35 -21 ' + G + ' -27', 'minecraft:sand keep')
    for (let i = 0; i < 6; i++) s((-19 + i * 2) + ' ' + Y + ' ' + (-33 + (i % 3) * 2), 'minecraft:lily_pad')
    // 路边小花
    let fl = ['minecraft:poppy', 'minecraft:dandelion', 'minecraft:cornflower', 'minecraft:pink_tulip', 'minecraft:oxeye_daisy']
    for (let t = -30; t <= 30; t += 3) {
      if (Math.abs(t) < 3) continue
      ;[[2, t], [-2, t], [t, 2], [t, -2]].forEach((c, i) => s(c[0] + ' ' + Y + ' ' + c[1], fl[(t + 30 + i) % fl.length] + ' keep'))
    }
    // 果树
    ;[[30, 30], [-30, 30], [30, -30], [-30, -32], [-34, 0]].forEach(c => run(server, inDim(D, 'place feature minecraft:oak ' + c[0] + ' ' + Y + ' ' + c[1])))
    server.persistentData.putInt('sb_farm_v', 2)
  }

  // ---------- 星辉矿洞美化：水晶大厅 + 四条坑道 ----------
  function decorateMine(server) {
    let D = 'sakura:mine'
    let f = function (a, b) { run(server, inDim(D, 'fill ' + a + ' ' + b)) }
    let s = function (a, b) { run(server, inDim(D, 'setblock ' + a + ' ' + b)) }
    f('-8 39 -8 8 46 8', 'minecraft:air')
    f('-8 38 -8 8 38 8', 'minecraft:polished_andesite')
    for (let i = -8; i <= 8; i += 4) {
      f(i + ' 38 -8 ' + i + ' 38 8', 'minecraft:polished_deepslate')
      f('-8 38 ' + i + ' 8 38 ' + i, 'minecraft:polished_deepslate')
    }
    // 矿井支架
    ;[[-7, -7], [7, -7], [-7, 7], [7, 7], [-7, 0], [7, 0], [0, 7]].forEach(c => f(c[0] + ' 39 ' + c[1] + ' ' + c[0] + ' 45 ' + c[1], 'minecraft:stripped_spruce_log'))
    f('-8 46 -7 8 46 -7', 'minecraft:spruce_planks')
    f('-8 46 7 8 46 7', 'minecraft:spruce_planks')
    f('-7 46 -8 -7 46 8', 'minecraft:spruce_planks')
    f('7 46 -8 7 46 8', 'minecraft:spruce_planks')
    ;[[-4, -7], [4, -7], [-4, 7], [4, 7], [-7, -4], [-7, 4], [7, -4], [7, 4]].forEach(c => s(c[0] + ' 45 ' + c[1], 'minecraft:lantern[hanging=true]'))
    // 紫水晶装饰
    ;[[-8, 41, -3, 'east'], [8, 41, 3, 'west'], [-3, 41, 8, 'north'], [3, 41, -8, 'south']].forEach(c => {
      s(c[0] + ' ' + c[1] + ' ' + c[2], 'minecraft:amethyst_block')
      let dx = c[3] === 'east' ? 1 : (c[3] === 'west' ? -1 : 0), dz = c[3] === 'south' ? 1 : (c[3] === 'north' ? -1 : 0)
      s((c[0] + dx) + ' ' + c[1] + ' ' + (c[2] + dz), 'minecraft:amethyst_cluster[facing=' + c[3] + ']')
    })
    s('0 39 0', 'minecraft:shroomlight')
    // 四条坑道，方便往深处找矿
    f('9 39 -1 40 41 1', 'minecraft:air')
    f('-40 39 -1 -9 41 1', 'minecraft:air')
    f('-1 39 9 1 41 40', 'minecraft:air')
    f('-1 39 -40 1 41 -9', 'minecraft:air')
    for (let t = 12; t <= 40; t += 6) {
      ;[[t, 41, 2], [-t, 41, 2], [2, 41, t], [2, 41, -t]].forEach(c => s(c[0] + ' ' + c[1] + ' ' + c[2], 'minecraft:lantern keep'))
    }
    f('9 38 0 40 38 0', 'minecraft:polished_andesite')
    f('10 39 0 40 39 0', 'minecraft:rail')
    s('0 39 -6', 'kubejs:hub_gate')
    run(server, inDim(D, 'kill @e[type=minecraft:text_display,x=0.5,y=41.2,z=-3.5,distance=..2]'))
    run(server, inDim(D, 'summon minecraft:text_display 0.5 41.5 -5.5 {billboard:"center",text:\'{"text":"✿ 回到主城 ✿","color":"light_purple"}\'}'))
    run(server, inDim(D, 'summon minecraft:text_display 0.5 44 0.5 {billboard:"center",text:\'{"text":"星辉矿洞 · 越深越好","color":"aqua","bold":true}\'}'))
    server.persistentData.putInt('sb_mine_v', 2)
  }

  // ---------- 深层矿洞：y=-40 的深岩大厅 ----------
  function buildDeepMine(server) {
    let D = 'sakura:mine'
    let f = function (a, b) { run(server, inDim(D, 'fill ' + a + ' ' + b)) }
    let s = function (a, b) { run(server, inDim(D, 'setblock ' + a + ' ' + b)) }
    f('-8 -40 -8 8 -33 8', 'minecraft:air')
    f('-8 -41 -8 8 -41 8', 'minecraft:polished_blackstone_bricks')
    for (let i = -8; i <= 8; i += 4) { f(i + ' -41 -8 ' + i + ' -41 8', 'minecraft:gilded_blackstone'); f('-8 -41 ' + i + ' 8 -41 ' + i, 'minecraft:gilded_blackstone') }
    ;[[-7, -7], [7, -7], [-7, 7], [7, 7]].forEach(c => f(c[0] + ' -40 ' + c[1] + ' ' + c[0] + ' -34 ' + c[1], 'minecraft:crying_obsidian'))
    ;[[-4, -4], [4, -4], [-4, 4], [4, 4], [0, -7], [0, 7], [-7, 0], [7, 0]].forEach(c => s(c[0] + ' -34 ' + c[1], 'minecraft:soul_lantern[hanging=true]'))
    s('0 -40 0', 'minecraft:respawn_anchor[charges=4]')
    f('9 -40 -1 40 -38 1', 'minecraft:air')
    f('-40 -40 -1 -9 -38 1', 'minecraft:air')
    f('-1 -40 9 1 -38 40', 'minecraft:air')
    f('-1 -40 -40 1 -38 -9', 'minecraft:air')
    for (let t = 12; t <= 40; t += 6) {
      ;[[t, -38, 2], [-t, -38, 2], [2, -38, t], [2, -38, -t]].forEach(c => s(c[0] + ' ' + c[1] + ' ' + c[2], 'minecraft:soul_lantern keep'))
    }
    s('0 -40 -6', 'kubejs:hub_gate')
    run(server, inDim(D, 'summon minecraft:text_display 0.5 -38.5 -5.5 {billboard:"center",text:\'{"text":"✿ 回到主城 ✿","color":"light_purple"}\'}'))
    run(server, inDim(D, 'summon minecraft:text_display 0.5 -36 0.5 {billboard:"center",text:\'{"text":"深层矿洞 · 小心强敌","color":"dark_red","bold":true}\'}'))
  }

  // 老存档升级：[目标版本, 升级函数, 版本键]
  let UPGRADES = {
    hub: [3, function (server) {
      run(server, inDim('sakura:hub', 'kill @e[tag=sb_npc]'))
      decorateHub(server)
      spawnAllStalls(server)
      server.persistentData.putInt('sb_hub_v', 3)
    }, 'sb_hub_v'],
    farm: [2, decorateFarm, 'sb_farm_v'],
    mine: [2, decorateMine, 'sb_mine_v']
  }

  let BUILDERS = { hub: buildHub, farm: buildFarm, mine: buildMine, deepmine: buildDeepMine,
    graveyard: function (s) { global.SBZ.buildGraveyard(s) } }
  for (let i = 1; i <= 6; i++) { let t = i; BUILDERS['mine' + t] = function (s) { global.SBZ.buildMine(s, t) } }

  // 首次进入：先强制加载区块，过 1 秒再建造，再送人进去
  function ensureBuilt(server, key, then) {
    let w = SB.WARPS[key]
    let flag = 'sb_built_' + key
    let up = UPGRADES[key]
    if (up && server.persistentData.getBoolean(flag) && server.persistentData.getInt(up[2]) < up[0]) {
      run(server, inDim(w.dim, 'forceload add -48 -48 48 48'))
      server.scheduleInTicks(30, () => {
        up[1](server)
        if (key !== 'hub') run(server, inDim(w.dim, 'forceload remove -48 -48 48 48'))
        then()
      })
      return
    }
    if (!BUILDERS[key] || server.persistentData.getBoolean(flag)) { then(); return }
    let cx = w.pos ? Math.floor(w.pos[0]) : 0, cz = w.pos ? Math.floor(w.pos[2]) : 0
    let area = (cx - 48) + ' ' + (cz - 48) + ' ' + (cx + 48) + ' ' + (cz + 48)
    run(server, inDim(w.dim, 'forceload add ' + area))
    server.scheduleInTicks(30, () => {
      BUILDERS[key](server)
      server.persistentData.putBoolean(flag, true)
      if (key !== 'hub') run(server, inDim(w.dim, 'forceload remove ' + area))
      then()
    })
  }

  function warp(player, key) {
    let server = player.server
    let w = SB.WARPS[key]
    if (!w) { player.tell(Text.of('没有这个传送点。').red()); return }
    if (w.req && L.skillLevel(player, w.req[0]) < w.req[1]) {
      let s = SB.SKILLS[w.req[0]]
      player.tell(Text.of('需要 ' + s.name + ' 等级 ' + w.req[1] + ' 才能前往' + w.name + '。').red())
      return
    }
    if (w.pass && !player.persistentData.getBoolean('sb_pass_' + w.pass) && !player.isCreative()) {
      let P = SB.PASSES[w.pass]
      player.tell(Text.of('进入' + w.name + '需要「' + P.name + '」（一次性 ' + L.fmt(P.cost) + ' 金币）  ').yellow()
        .append(Text.of('[购买]').green().clickRunCommand('/sb pass ' + w.pass)))
      return
    }
    let name = player.username
    if (key === 'island') {
      if (!global.SBI.home(player)) player.tell(Text.of('你还没有岛屿（需要在「二次元空岛」世界里游玩）。').red())
      return
    }
    run(server, 'effect give ' + name + ' minecraft:slow_falling 6 0 true')
    if (w.spread) {
      run(server, inDim(w.dim, 'tp ' + name + ' 0 200 0'))
      server.scheduleInTicks(5, () => {
        run(server, inDim(w.dim, 'spreadplayers 0 0 0 32 false ' + name))
        player.tell(Text.of('✿ 来到了 ' + w.name).lightPurple())
      })
      return
    }
    let first = BUILDERS[key] && !server.persistentData.getBoolean('sb_built_' + key)
    if (first) player.tell(Text.of(w.name + ' 正在第一次建造，请稍等…').gray())
    ensureBuilt(server, key, () => {
      run(server, inDim(w.dim, 'tp ' + name + ' ' + w.pos[0] + ' ' + w.pos[1] + ' ' + w.pos[2]))
      player.tell(Text.of('✿ 来到了 ' + w.name).lightPurple())
    })
  }

  global.SBW = {
    warp: warp,
    buyPass: function (p, key) {
      let P = SB.PASSES[key]
      if (!P) return
      if (p.persistentData.getBoolean('sb_pass_' + key)) { p.tell(Text.of('你已经有' + P.name + '了。').gray()); return }
      if (L.coins(p) < P.cost) { p.tell(Text.of('金币不够（需要 ' + L.fmt(P.cost) + '）。去麦浪原野收些作物卖钱吧！').red()); return }
      L.addCoins(p, -P.cost)
      p.persistentData.putBoolean('sb_pass_' + key, true)
      p.tell(Text.of('✦ 获得了「' + P.name + '」！').gold().bold().append(Text.of(' [现在出发]').green().clickRunCommand('/sb warp ' + key)))
    }
  }

  // 传送阵：在私人岛屿上 → 主城；在其他地方 → 主城或回岛
  BlockEvents.rightClicked('kubejs:hub_gate', event => {
    if (event.hand != 'MAIN_HAND') return
    let dim = String(event.level.dimension)
    if (dim === 'sakura:dungeon' && global.SBD) global.SBD.leave(event.player)
    else warp(event.player, dim === 'sakura:hub' ? 'island' : 'hub')
    event.cancel()
  })

  // ---------- 公共区域保护 ----------
  let PROTECTED = { 'sakura:hub': true, 'sakura:farm': true, 'sakura:dungeon': true, 'sakura:graveyard': true, 'sakura:mines': true }
  let FARM_REGROW = {
    'minecraft:wheat': 'minecraft:wheat[age=0]',
    'minecraft:carrots': 'minecraft:carrots[age=0]',
    'minecraft:potatoes': 'minecraft:potatoes[age=0]'
  }

  function isCreative(p) { return p && p.isCreative() }

  global.SBW.protectedBreak = function (event) {
    let dim = String(event.level.dimension)
    if (!PROTECTED[dim] || isCreative(event.player)) return false
    if (dim === 'sakura:mines') return global.SBZ.minesBreak(event)
    let id = String(event.block.id)
    if (dim === 'sakura:farm') {
      let b = event.block
      let server = event.server
      let x = b.x, y = b.y, z = b.z
      if (FARM_REGROW[id]) {
        // 定时刷新：收割后先变回幼苗，30 秒后直接长熟
        server.scheduleInTicks(2, () => run(server, inDim(dim, 'setblock ' + x + ' ' + y + ' ' + z + ' ' + FARM_REGROW[id])))
        server.scheduleInTicks(600, () => run(server, inDim(dim, 'execute if block ' + x + ' ' + y + ' ' + z + ' ' + id + ' run setblock ' + x + ' ' + y + ' ' + z + ' ' + id + '[age=7]')))
        return false
      }
      if (id === 'minecraft:pumpkin' || id === 'minecraft:melon') {
        server.scheduleInTicks(600, () => run(server, inDim(dim, 'setblock ' + x + ' ' + y + ' ' + z + ' ' + id + ' keep')))
        return false
      }
      if (id === 'minecraft:sugar_cane') {
        server.scheduleInTicks(600, () => run(server, inDim(dim, 'fill ' + x + ' ' + y + ' ' + z + ' ' + x + ' ' + (G + 3) + ' ' + z + ' minecraft:sugar_cane keep')))
        return false
      }
    }
    event.player.tell(Text.of('这里是公共区域，不能破坏。').red())
    return true
  }

  BlockEvents.placed(event => {
    let dim = String(event.level.dimension)
    if (!PROTECTED[dim] || isCreative(event.player)) return
    if (event.player) event.player.tell(Text.of('这里是公共区域，不能放置方块。').red())
    event.cancel()
  })

  // NPC 不受伤害（双保险）
  EntityEvents.hurt(event => {
    if (event.entity.tags.contains('sb_npc')) event.cancel()
  })
})()
