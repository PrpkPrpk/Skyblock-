// 樱空物语 —— 首次进入世界时生成初始樱花岛
// 只在“二次元空岛”世界类型（虚空世界）中生效：检测出生点下方是否为空。

const ISLAND_KEY = 'sakura_skyblock_island_built'
const SPAWN = { x: 0, y: 64, z: 1 }

function buildIsland(server) {
  const cmds = [
    // 岛体：两层泥土 + 草方块，带一个小凸角（经典 L 形）
    'fill -3 60 -3 3 62 3 minecraft:dirt',
    'fill -3 63 -3 3 63 3 minecraft:grass_block',
    'fill 4 61 -1 6 62 1 minecraft:dirt',
    'fill 4 63 -1 6 63 1 minecraft:grass_block',
    'fill -2 59 -2 2 59 2 minecraft:dirt',
    'setblock 0 58 0 minecraft:bedrock',
    // 一棵樱花树（失败也没关系，箱子里有树苗）
    'place feature minecraft:cherry -2 64 -2',
    // 粉色小装饰
    'setblock 2 64 -2 minecraft:pink_petals[flower_amount=4]',
    'setblock -3 64 2 minecraft:pink_petals[flower_amount=3]',
    'setblock 5 64 0 minecraft:pink_tulip',
    // 初始补给箱
    'setblock 2 64 2 minecraft:chest[facing=north]{CustomName:\'{"text":"樱空补给箱","color":"light_purple"}\',Items:[' +
      '{Slot:0b,id:"minecraft:lava_bucket",Count:1b},' +
      '{Slot:1b,id:"minecraft:ice",Count:2b},' +
      '{Slot:2b,id:"minecraft:cherry_sapling",Count:2b},' +
      '{Slot:3b,id:"minecraft:oak_sapling",Count:1b},' +
      '{Slot:4b,id:"minecraft:bone_meal",Count:8b},' +
      '{Slot:5b,id:"minecraft:melon_seeds",Count:1b},' +
      '{Slot:6b,id:"minecraft:pumpkin_seeds",Count:1b},' +
      '{Slot:7b,id:"minecraft:sugar_cane",Count:1b},' +
      '{Slot:8b,id:"minecraft:red_mushroom",Count:1b},' +
      '{Slot:9b,id:"minecraft:brown_mushroom",Count:1b},' +
      '{Slot:10b,id:"kubejs:sakura_sieve",Count:1b},' +
      '{Slot:11b,id:"minecraft:string",Count:4b},' +
      '{Slot:13b,id:"kubejs:star_candy",Count:3b}' +
    ']}',
    'setworldspawn ' + SPAWN.x + ' ' + SPAWN.y + ' ' + SPAWN.z,
    'gamerule spawnRadius 0'
  ]
  cmds.forEach(c => server.runCommandSilent(c))
}

PlayerEvents.loggedIn(event => {
  const server = event.server
  const player = event.player
  const data = server.persistentData

  if (!data.getBoolean(ISLAND_KEY)) {
    // 只在虚空世界里造岛：出生点附近 y=0~70 全是空气才算虚空
    const level = server.getLevel('minecraft:overworld')
    let isVoid = true
    for (let y = 0; y <= 70 && isVoid; y += 5) {
      if (!level.getBlock(0, y, 0).id.equals('minecraft:air')) isVoid = false
    }
    data.putBoolean(ISLAND_KEY, true)
    if (!isVoid) return

    buildIsland(server)
    server.runCommandSilent('effect give ' + player.username + ' minecraft:slow_falling 10 0 true')
    server.runCommandSilent('tp ' + player.username + ' ' + SPAWN.x + '.5 ' + SPAWN.y + ' ' + SPAWN.z + '.5')

    server.scheduleInTicks(40, () => {
      server.tell(Text.of('✿ 欢迎来到樱空物语 ~ 二次元的天空之岛 ✿').lightPurple().bold())
      server.tell(Text.of('脚下这座小岛就是你的全部了。打开身边的「樱空补给箱」吧！').white())
      server.tell(Text.of('手持「樱花筛网」右键沙砾/沙子/泥土可以筛出资源。按 L 查看「樱空之旅」任务线。').gray())
    })
  }
})
