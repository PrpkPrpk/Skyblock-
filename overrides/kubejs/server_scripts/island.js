// 樱空物语 —— 私人岛屿
// 每个玩家第一次进入「二次元空岛」世界时，在主世界虚空里分到一座自己的樱花岛。
// 第 n 个玩家的岛屿中心在 x = n * 1024, z = 0。

(function () {
  let SPACING = 1024
  let Y = 64

  function islandCenter(idx) { return { x: idx * SPACING, y: Y, z: 0 } }

  function isVoidWorld(server) {
    let level = server.getLevel('minecraft:overworld')
    for (let y = 0; y <= 70; y += 5) {
      if (String(level.getBlock(0, y, 0).id) !== 'minecraft:air') return false
    }
    return true
  }

  function buildIsland(server, c) {
    let X = c.x, Z = c.z
    let f = function (x1, y1, z1, x2, y2, z2, block) {
      server.runCommandSilent('fill ' + (X + x1) + ' ' + y1 + ' ' + (Z + z1) + ' ' + (X + x2) + ' ' + y2 + ' ' + (Z + z2) + ' ' + block)
    }
    let s = function (x, y, z, block) {
      server.runCommandSilent('setblock ' + (X + x) + ' ' + y + ' ' + (Z + z) + ' ' + block)
    }
    f(-3, 60, -3, 3, 62, 3, 'minecraft:dirt')
    f(-3, 63, -3, 3, 63, 3, 'minecraft:grass_block')
    f(4, 61, -1, 6, 62, 1, 'minecraft:dirt')
    f(4, 63, -1, 6, 63, 1, 'minecraft:grass_block')
    f(-2, 59, -2, 2, 59, 2, 'minecraft:dirt')
    s(0, 58, 0, 'minecraft:bedrock')
    server.runCommandSilent('place feature minecraft:cherry ' + (X - 2) + ' 64 ' + (Z - 2))
    s(2, 64, -2, 'minecraft:pink_petals[flower_amount=4]')
    s(-3, 64, 2, 'minecraft:pink_petals[flower_amount=3]')
    // 小装饰：花、路灯、草丛
    s(-1, 64, 3, 'minecraft:allium')
    s(3, 64, -1, 'minecraft:pink_tulip')
    s(0, 64, -3, 'minecraft:lily_of_the_valley')
    s(-3, 64, 0, 'minecraft:pink_petals[flower_amount=2]')
    s(3, 64, -3, 'minecraft:cherry_fence')
    s(3, 65, -3, 'minecraft:cherry_fence')
    s(3, 66, -3, 'minecraft:lantern')
    s(5, 64, -1, 'minecraft:grass')
    // 岛底的垂根和发光浆果，让浮岛看起来更自然
    s(-1, 58, 1, 'minecraft:hanging_roots')
    s(1, 58, -1, 'minecraft:hanging_roots')
    s(0, 57, 0, 'minecraft:cave_vines_plant[berries=true]')
    // 通往主城的传送阵（两侧樱木柱）
    s(6, 64, 0, 'kubejs:hub_gate')
    s(6, 64, -1, 'minecraft:cherry_fence')
    s(6, 64, 1, 'minecraft:cherry_fence')
    s(6, 65, -1, 'minecraft:lantern')
    s(6, 65, 1, 'minecraft:lantern')
    // 开局赠送的圆石小人
    s(4, 64, 1, 'kubejs:minion_cobblestone_1')
    s(2, 64, 2, 'minecraft:chest[facing=north]{CustomName:\'{"text":"樱空补给箱","color":"light_purple"}\',Items:[' +
      '{Slot:0b,id:"minecraft:lava_bucket",Count:1b},' +
      '{Slot:1b,id:"minecraft:ice",Count:2b},' +
      '{Slot:2b,id:"minecraft:cherry_sapling",Count:2b},' +
      '{Slot:3b,id:"minecraft:oak_sapling",Count:1b},' +
      '{Slot:4b,id:"minecraft:bone_meal",Count:8b},' +
      '{Slot:5b,id:"minecraft:wheat_seeds",Count:4b},' +
      '{Slot:6b,id:"minecraft:melon_seeds",Count:1b},' +
      '{Slot:7b,id:"minecraft:pumpkin_seeds",Count:1b},' +
      '{Slot:8b,id:"minecraft:sugar_cane",Count:1b},' +
      '{Slot:9b,id:"minecraft:wooden_pickaxe",Count:1b},' +
      '{Slot:10b,id:"kubejs:sakura_sieve",Count:1b},' +
      '{Slot:11b,id:"minecraft:string",Count:4b},' +
      '{Slot:13b,id:"kubejs:star_candy",Count:3b}' +
    ']}')
  }

  function registerMinion(server, owner, c) {
    // 让开局小人也走小人系统
    if (global.SBM) global.SBM.register(server, 'minecraft:overworld', c.x + 4, 64, c.z + 1, 'cobblestone', 1, owner)
  }

  global.SBI = {
    // 把玩家送回自己的岛（没有岛就新建）
    home: function (player) {
      let server = player.server
      let d = player.persistentData
      if (!d.contains('sb_island')) return false
      let c = islandCenter(d.getInt('sb_island'))
      server.runCommandSilent('execute in minecraft:overworld run tp ' + player.username + ' ' + (c.x + 0.5) + ' ' + (Y + 1) + ' ' + (c.z + 1.5))
      return true
    },
    center: islandCenter
  }

  PlayerEvents.loggedIn(event => {
    let server = event.server
    let player = event.player
    let sdata = server.persistentData
    let d = player.persistentData

    // 只在虚空世界启用 SkyBlock：第一次有人进入时检测一次
    if (!sdata.contains('sb_enabled')) sdata.putBoolean('sb_enabled', isVoidWorld(server))
    if (!sdata.getBoolean('sb_enabled')) return

    server.runCommandSilent('gamerule keepInventory true')
    server.runCommandSilent('gamerule spawnRadius 0')
    global.SBL.syncStages(player)
    global.SBL.recalcStats(player)

    if (d.contains('sb_island')) return

    let idx = sdata.getInt('sb_island_count')
    sdata.putInt('sb_island_count', idx + 1)
    d.putInt('sb_island', idx)
    let c = islandCenter(idx)
    let name = player.username

    // 远处的岛屿需要先加载区块
    server.runCommandSilent('execute in minecraft:overworld run forceload add ' + (c.x - 16) + ' ' + (c.z - 16) + ' ' + (c.x + 16) + ' ' + (c.z + 16))
    server.runCommandSilent('effect give ' + name + ' minecraft:slow_falling 15 0 true')
    server.runCommandSilent('effect give ' + name + ' minecraft:resistance 15 4 true')
    if (idx === 0) {
      buildIsland(server, c)
      server.runCommandSilent('setworldspawn ' + c.x + ' ' + (Y + 1) + ' ' + (c.z + 1))
    }
    server.scheduleInTicks(idx === 0 ? 1 : 20, () => {
      if (idx !== 0) buildIsland(server, c)
      registerMinion(server, name, c)
      server.runCommandSilent('spawnpoint ' + name + ' ' + c.x + ' ' + (Y + 1) + ' ' + (c.z + 1))
      server.runCommandSilent('execute in minecraft:overworld run tp ' + name + ' ' + (c.x + 0.5) + ' ' + (Y + 1) + ' ' + (c.z + 1.5))
      server.runCommandSilent('execute in minecraft:overworld run forceload remove ' + (c.x - 16) + ' ' + (c.z - 16) + ' ' + (c.x + 16) + ' ' + (c.z + 16))
      player.give('kubejs:sb_menu')
    })

    server.scheduleInTicks(60, () => {
      player.tell(Text.of('✿ 欢迎来到樱空物语 ~ 二次元的天空之岛 ✿').lightPurple().bold())
      player.tell(Text.of('这座小岛是你的私人岛屿。右键「樱之魔导书」打开菜单（或输入 /sb）。').white())
      player.tell(Text.of('岛边的粉色「樱之传送阵」通往主城，去那里买东西、出售战利品、前往各个资源区。').gray())
      player.tell(Text.of('种田、砍树、挖矿、打怪都会提升技能和收集，解锁新区域、新配方和小人。').gray())
    })
  })
})()
