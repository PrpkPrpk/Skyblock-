// 樱空物语 —— 物品说明

ItemEvents.tooltip(event => {
  event.add('kubejs:sb_menu', [
    Text.of('右键打开 SkyBlock 菜单').lightPurple(),
    Text.of('技能 · 收集 · 小人 · 传送 · 出售 · 银行').gray(),
    Text.of('也可以输入 /sb').darkGray()
  ])
  event.add('kubejs:hub_gate', [Text.of('右键：前往樱之主城 / 回到自己的岛屿').lightPurple()])
  event.add('kubejs:harvest_scythe', [Text.of('收割成熟作物时 30% 几率额外掉落').green()])
  event.add('kubejs:starlight_pickaxe', [Text.of('挖矿时 25% 几率额外掉落').green()])
  event.add('kubejs:sakura_blade_axe', [Text.of('砍树时 30% 几率额外掉落原木').green()])
  event.add('kubejs:magical_girl_wand', [Text.of('打怪获得的金币 ×1.5').green()])
  event.add(/kubejs:enchanted_.*/, [Text.of('由 160 个原材料精炼而成').aqua(), Text.of('用来合成高级小人和装备').gray()])
  event.add(/kubejs:minion_.*/, [
    Text.of('放在私人岛屿上，会自动产出资源').lightPurple(),
    Text.of('离线也会工作，右键收取').gray()
  ])
})
