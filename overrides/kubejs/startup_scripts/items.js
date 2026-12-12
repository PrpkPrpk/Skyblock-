// 樱空物语 Sakura Skyblock —— 自定义物品
// KubeJS 6 (Minecraft 1.20.1 Forge)

StartupEvents.registry('item', event => {
  // 樱花筛网：手持右键沙砾 / 沙子 / 泥土，筛出资源
  event.create('sakura_sieve')
    .maxStackSize(1)
    .rarity('uncommon')

  // 魔法少女之锤：圆石→沙砾→沙子→樱花粉尘
  event.create('magic_girl_hammer', 'pickaxe')
    .tier('iron')
    .rarity('uncommon')

  // 星之碎片：筛沙砾时偶尔闪现的星星
  event.create('star_fragment')
    .rarity('rare')
    .glow(true)

  // 樱花粉尘：锤碎沙子得到，可做黏土
  event.create('sakura_dust')

  // 星之糖果：吃了会变得轻飘飘的
  event.create('star_candy')
    .rarity('rare')
    .food(food => {
      food.hunger(4)
        .saturation(0.6)
        .alwaysEdible()
        .effect('minecraft:speed', 600, 0, 1)
        .effect('minecraft:jump_boost', 600, 0, 1)
        .effect('minecraft:slow_falling', 200, 0, 1)
    })
})
