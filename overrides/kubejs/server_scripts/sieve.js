// 樱空物语 —— 樱花筛网

// [物品, 概率]
const SIEVE_LOOT = {
  'minecraft:gravel': [
    ['minecraft:flint', 0.30],
    ['minecraft:iron_nugget', 0.35],
    ['minecraft:iron_nugget', 0.20],
    ['minecraft:gold_nugget', 0.12],
    ['minecraft:raw_copper', 0.10],
    ['minecraft:coal', 0.15],
    ['minecraft:lapis_lazuli', 0.06],
    ['minecraft:redstone', 0.08],
    ['minecraft:amethyst_shard', 0.04],
    ['minecraft:pointed_dripstone', 0.03],
    ['kubejs:star_fragment', 0.05],
    ['minecraft:emerald', 0.010],
    ['minecraft:diamond', 0.008]
  ],
  'minecraft:sand': [
    ['minecraft:cactus', 0.04],
    ['minecraft:kelp', 0.06],
    ['minecraft:sea_pickle', 0.03],
    ['minecraft:prismarine_shard', 0.04],
    ['minecraft:gold_nugget', 0.08],
    ['minecraft:turtle_egg', 0.005],
    ['minecraft:sniffer_egg', 0.002]
  ],
  'minecraft:dirt': [
    ['minecraft:wheat_seeds', 0.20],
    ['minecraft:beetroot_seeds', 0.05],
    ['minecraft:potato', 0.05],
    ['minecraft:carrot', 0.05],
    ['minecraft:sweet_berries', 0.04],
    ['minecraft:bamboo', 0.03],
    ['minecraft:cocoa_beans', 0.02],
    ['minecraft:cherry_sapling', 0.04],
    ['minecraft:oak_sapling', 0.03],
    ['minecraft:birch_sapling', 0.03],
    ['minecraft:spruce_sapling', 0.03],
    ['minecraft:jungle_sapling', 0.03],
    ['minecraft:acacia_sapling', 0.03],
    ['minecraft:dark_oak_sapling', 0.03],
    ['minecraft:mangrove_propagule', 0.02],
    ['minecraft:pink_petals', 0.05],
    ['minecraft:bone', 0.06],
    ['minecraft:glow_berries', 0.01]
  ],
  'minecraft:soul_sand': [
    ['minecraft:quartz', 0.25],
    ['minecraft:nether_wart', 0.08],
    ['minecraft:glowstone_dust', 0.10],
    ['minecraft:ghast_tear', 0.01],
    ['minecraft:blaze_powder', 0.02]
  ]
}

BlockEvents.rightClicked(event => {
  if (event.hand != 'MAIN_HAND') return
  if (event.item.id != 'kubejs:sakura_sieve') return
  const blockId = event.block.id
  const loot = SIEVE_LOOT[blockId]
  if (!loot) return

  loot.forEach(entry => {
    if (Math.random() < entry[1]) event.block.popItem(entry[0])
  })
  event.block.set('minecraft:air')
  event.player.swing()
  event.server.runCommandSilent(
    'playsound minecraft:block.cherry_leaves.break block @a ' +
    event.block.x + ' ' + event.block.y + ' ' + event.block.z + ' 1 1.4'
  )
  event.cancel()
})

// 魔法少女之锤的逻辑在 sb_skills.js 里（和技能经验共用一个破坏事件）
