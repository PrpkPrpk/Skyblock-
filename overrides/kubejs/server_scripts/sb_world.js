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

    // NPC 摊位：[x, z, 标签, 名字, 职业]
    let npcs = [
      [-12, -8, 'farm', '农具店·小樱', 'farmer'],
      [-12, 8, 'builder', '建材屋·雏', 'mason'],
      [12, -8, 'mining', '矿具店·铃', 'toolsmith'],
      [12, 8, 'weapon', '武器屋·千夜', 'weaponsmith'],
      [-8, 16, 'sweets', '甜品屋·糖糖', 'butcher'],
      [8, 16, 'bank', '银行·诗织', 'librarian'],
      [0, 20, 'warp', '传送使·星乃', 'cartographer'],
      [8, -16, 'sell', '收购商·奈奈', 'leatherworker']
    ]
    npcs.forEach(n => makeStall(server, n[0], n[1], n[2], n[3], n[4]))
    buildHubV2(server)
  }

  function makeStall(server, x, z, tag, title, prof) {
    let D = 'sakura:hub'
    let f = function (a, b) { run(server, inDim(D, 'fill ' + a + ' ' + b)) }
    f((x - 2) + ' 67 ' + (z - 2) + ' ' + (x + 2) + ' 67 ' + (z + 2), 'minecraft:pink_wool')
    ;[[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(o => {
      f((x + o[0]) + ' 64 ' + (z + o[1]) + ' ' + (x + o[0]) + ' 66 ' + (z + o[1]), 'minecraft:cherry_fence')
    })
    run(server, inDim(D, 'summon minecraft:villager ' + (x + 0.5) + ' 64 ' + (z + 0.5) +
      ' {NoAI:1b,Invulnerable:1b,Silent:1b,PersistenceRequired:1b,CustomNameVisible:1b,' +
      'CustomName:\'{"text":"' + title + '","color":"light_purple"}\',Tags:["sb_npc","sb_npc_' + tag + '"],' +
      'VillagerData:{profession:"minecraft:' + prof + '",level:5,type:"minecraft:plains"}}'))
  }

  // 第二阶段新增的 NPC（老存档第一次进主城时补上）
  function buildHubV2(server) {
    let more = [
      [-20, 0, 'pets', '宠物店·Momo', 'shepherd'],
      [20, 0, 'smith', '铁匠·锻', 'armorer'],
      [-8, -16, 'slayer', '讨伐者·茜', 'weaponsmith'],
      [-20, 10, 'dungeon', '地牢引导人·夜', 'cleric'],
      [20, 10, 'auction', '拍卖行·艾达', 'librarian'],
      [20, -10, 'bazaar', '交易所·商会', 'cartographer'],
      [-20, -10, 'accessories', '饰品屋·琉璃', 'mason'],
      [0, -14, 'fishing', '渔具店·汐', 'fisherman']
    ]
    more.forEach(n => makeStall(server, n[0], n[1], n[2], n[3], n[4]))
    server.persistentData.putInt('sb_hub_v', 2)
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
  }

  let BUILDERS = { hub: buildHub, farm: buildFarm, mine: buildMine }

  // 首次进入：先强制加载区块，过 1 秒再建造，再送人进去
  function ensureBuilt(server, key, then) {
    let w = SB.WARPS[key]
    let flag = 'sb_built_' + key
    if (key === 'hub' && server.persistentData.getBoolean(flag) && server.persistentData.getInt('sb_hub_v') < 2) {
      run(server, inDim(w.dim, 'forceload add -48 -48 48 48'))
      server.scheduleInTicks(30, () => { buildHubV2(server); then() })
      return
    }
    if (!BUILDERS[key] || server.persistentData.getBoolean(flag)) { then(); return }
    run(server, inDim(w.dim, 'forceload add -48 -48 48 48'))
    server.scheduleInTicks(30, () => {
      BUILDERS[key](server)
      server.persistentData.putBoolean(flag, true)
      if (key !== 'hub') run(server, inDim(w.dim, 'forceload remove -48 -48 48 48'))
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

  global.SBW = { warp: warp }

  // 传送阵：在私人岛屿上 → 主城；在其他地方 → 主城或回岛
  BlockEvents.rightClicked('kubejs:hub_gate', event => {
    if (event.hand != 'MAIN_HAND') return
    let dim = String(event.level.dimension)
    if (dim === 'sakura:dungeon' && global.SBD) global.SBD.leave(event.player)
    else warp(event.player, dim === 'sakura:hub' ? 'island' : 'hub')
    event.cancel()
  })

  // ---------- 公共区域保护 ----------
  let PROTECTED = { 'sakura:hub': true, 'sakura:farm': true, 'sakura:dungeon': true }
  let FARM_REGROW = {
    'minecraft:wheat': 'minecraft:wheat[age=0]',
    'minecraft:carrots': 'minecraft:carrots[age=0]',
    'minecraft:potatoes': 'minecraft:potatoes[age=0]'
  }

  function isCreative(p) { return p && p.isCreative() }

  global.SBW.protectedBreak = function (event) {
    let dim = String(event.level.dimension)
    if (!PROTECTED[dim] || isCreative(event.player)) return false
    let id = String(event.block.id)
    if (dim === 'sakura:farm') {
      let b = event.block
      let server = event.server
      let x = b.x, y = b.y, z = b.z
      if (FARM_REGROW[id]) {
        server.scheduleInTicks(2, () => run(server, inDim(dim, 'setblock ' + x + ' ' + y + ' ' + z + ' ' + FARM_REGROW[id])))
        return false
      }
      if (id === 'minecraft:pumpkin' || id === 'minecraft:melon') {
        server.scheduleInTicks(400, () => run(server, inDim(dim, 'setblock ' + x + ' ' + y + ' ' + z + ' ' + id + ' keep')))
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
