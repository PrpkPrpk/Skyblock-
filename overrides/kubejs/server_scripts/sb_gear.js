// 樱空物语 —— 宠物与重铸
// 宠物：右键宠物物品收进宠物栏，在 /sb pets 里装备。装备中的宠物会分到技能经验并提供属性。
// 重铸：在主城铁匠处花金币给武器/盔甲随机一个前缀，前缀提供属性。

(function () {
  let SB = global.SB
  let L = global.SBL
  let MAX_PETS = 20

  // ---------- 宠物存储 ----------
  function petList(p) {
    let s = p.persistentData.getString('sb_pets')
    if (!s) return []
    try { return JSON.parse(s) } catch (e) { return [] }
  }
  function savePets(p, list) { p.persistentData.putString('sb_pets', JSON.stringify(list)) }
  function setActive(p, pet) {
    if (pet) p.persistentData.putString('sb_pet', JSON.stringify(pet))
    else p.persistentData.remove('sb_pet')
    L.recalcStats(p)
  }

  function petLabel(pet) {
    let cfg = SB.PETS[pet.type]
    let r = L.rarityInfo(pet.rarity)
    let t = Text.of('[Lv' + L.petLevel(pet.xp) + '] ').gray()
    let n = Text.of(cfg ? cfg.name : pet.type)
    if (r.color === 'gold') n = n.gold()
    else if (r.color === 'dark_purple') n = n.darkPurple()
    else if (r.color === 'blue') n = n.blue()
    else if (r.color === 'green') n = n.green()
    else n = n.white()
    return t.append(n).append(Text.of(' ' + r.name).darkGray())
  }

  function statLine(stats) {
    let parts = []
    Object.keys(stats).forEach(k => {
      let v = Math.round(stats[k] * 10) / 10
      if (v !== 0) parts.push('+' + v + (k === 'crit_chance' || k === 'crit_damage' || k === 'sea_chance' || k === 'speed' ? '% ' : ' ') + (SB.STAT_NAMES[k] || k))
    })
    return parts.join('  ')
  }

  // 右键宠物物品：收进宠物栏
  ItemEvents.rightClicked(event => {
    let st = event.item
    let id = String(st.id)
    if (id.indexOf('kubejs:pet_') !== 0) return
    let p = event.player
    let rest = id.substring(11)
    let rarity = null, type = null
    SB.PET_RARITIES.forEach(r => {
      let suf = '_' + r.key
      if (rest.length > suf.length && rest.substring(rest.length - suf.length) === suf) { rarity = r.key; type = rest.substring(0, rest.length - suf.length) }
    })
    if (!type || !SB.PETS[type]) return
    let list = petList(p)
    if (list.length >= MAX_PETS) { p.tell(Text.of('宠物栏已满（' + MAX_PETS + '）。').red()); return }
    let xp = st.nbt ? st.nbt.getDouble('SbPetXp') : 0
    let pet = { type: type, rarity: rarity, xp: xp }
    list.push(pet)
    savePets(p, list)
    st.shrink(1)
    p.tell(Text.of('✿ ').lightPurple().append(petLabel(pet)).append(Text.of(' 加入了宠物栏！').lightPurple())
      .append(Text.of(' [去装备]').green().clickRunCommand('/sb pets')))
    event.cancel()
  })

  function petsMenu(p) {
    let LINE = '━━━━━━━━━━━━━━━━━━━━━━━━━━'
    p.tell(Text.of(LINE).lightPurple())
    p.tell(Text.of('  ✿ 宠物').lightPurple().bold())
    let act = L.activePet(p)
    if (act) {
      p.tell(Text.of(' 装备中：').yellow().append(petLabel(act))
        .append(Text.of(' [卸下]').red().clickRunCommand('/sb pet unequip')))
      p.tell(Text.of('   ' + statLine(L.petStats(act))).green())
      let lv = L.petLevel(act.xp)
      let ri = SB.PET_RARITIES.map(r => r.key).indexOf(act.rarity)
      if (ri >= 0 && ri < SB.PET_RARITIES.length - 1) {
        let next = SB.PET_RARITIES[ri + 1]
        p.tell(Text.of('   ').append(Text.of('[升阶为' + next.name + ']').gold().clickRunCommand('/sb pet upgrade')
          .hover(Text.of('需要 Lv30 以上，花费 ' + L.fmt(next.upgrade) + ' 金币（等级保留）'))))
      }
      if (lv < SB.PET_MAX_LEVEL) {
        let need = SB.petXpForLevel(lv)
        let into = act.xp
        for (let i = 1; i < lv; i++) into -= SB.petXpForLevel(i)
        p.tell(Text.of('   ' + L.bar(into, need, 20) + ' ' + L.fmt(into) + '/' + L.fmt(need)).darkAqua())
      }
    } else {
      p.tell(Text.of(' 现在没有装备宠物。').gray())
    }
    let list = petList(p)
    p.tell(Text.of(' 宠物栏 ' + list.length + '/' + MAX_PETS).gray())
    list.forEach((pet, i) => {
      p.tell(Text.of(' ').append(Text.of('[装备]').green().clickRunCommand('/sb pet equip ' + i)).append(Text.of(' '))
        .append(Text.of('[取出]').aqua().clickRunCommand('/sb pet take ' + i).hover(Text.of('变回物品，可以交易'))).append(Text.of(' '))
        .append(petLabel(pet)))
    })
    p.tell(Text.of(' 宠物在主城「宠物店·Momo」购买，副本里有几率掉落女仆精灵。').gray())
    p.tell(Text.of(LINE).lightPurple())
  }

  function petAction(p, action, idx) {
    let list = petList(p)
    let act = L.activePet(p)
    if (action === 'equip') {
      if (!list[idx]) return
      let pet = list.splice(idx, 1)[0]
      if (act) list.push(act)
      savePets(p, list)
      setActive(p, pet)
      p.tell(Text.of('装备了 ').green().append(petLabel(pet)))
    } else if (action === 'unequip') {
      if (!act) return
      if (list.length >= MAX_PETS) { p.tell(Text.of('宠物栏已满。').red()); return }
      list.push(act)
      savePets(p, list)
      setActive(p, null)
      p.tell(Text.of('卸下了宠物。').gray())
    } else if (action === 'take') {
      if (!list[idx]) return
      let pet = list.splice(idx, 1)[0]
      savePets(p, list)
      p.give(Item.of('kubejs:pet_' + pet.type + '_' + pet.rarity, 1, '{SbPetXp:' + pet.xp.toFixed(1) + 'd}'))
      p.tell(Text.of('取出了 ').gray().append(petLabel(pet)))
    } else if (action === 'upgrade') {
      if (!act) return
      let keys = SB.PET_RARITIES.map(r => r.key)
      let ri = keys.indexOf(act.rarity)
      if (ri < 0 || ri >= keys.length - 1) { p.tell(Text.of('已经是最高稀有度。').gray()); return }
      if (L.petLevel(act.xp) < 30) { p.tell(Text.of('宠物需要 Lv30 以上才能升阶。').red()); return }
      let cost = SB.PET_RARITIES[ri + 1].upgrade
      if (L.coins(p) < cost) { p.tell(Text.of('金币不够（需要 ' + L.fmt(cost) + '）。').red()); return }
      L.addCoins(p, -cost)
      act.rarity = keys[ri + 1]
      setActive(p, act)
      p.tell(Text.of('✦ 升阶成功！').gold().bold().append(petLabel(act)))
    }
  }

  // ---------- 重铸 ----------
  function reforgeKind(id) {
    if (/helmet|chestplate|leggings|boots/.test(id)) return 'armor'
    if (/sword|_axe|bow|trident|wand|staff|blade|scythe/.test(id)) return 'weapon'
    return null
  }

  function reforge(p) {
    if (global.SBX && global.SBX.reforgeGear(p)) return
    let st = p.mainHandItem
    let id = String(st.id)
    let kind = reforgeKind(id)
    if (st.isEmpty() || !kind) { p.tell(Text.of('铁匠·锻：「把武器或者盔甲拿在主手上再来找我。」').gray()); return }
    let rare = /diamond|netherite|kubejs:/.test(id)
    let cost = rare ? SB.REFORGES.costRare : SB.REFORGES.cost
    if (L.coins(p) < cost) { p.tell(Text.of('重铸需要 ' + L.fmt(cost) + ' 金币。').red()); return }
    let list = SB.REFORGES[kind]
    let cur = st.nbt ? String(st.nbt.getString('SbReforge')) : ''
    let choice = list[Math.floor(Math.random() * list.length)]
    let guard = 0
    while (choice.name === cur && guard++ < 10) choice = list[Math.floor(Math.random() * list.length)]
    L.addCoins(p, -cost)
    st.getOrCreateTag().putString('SbReforge', choice.name)
    st.resetHoverName()
    st.setHoverName(Text.of(choice.name + ' ').gold().italic(false).append(st.getHoverName()))
    L.recalcStats(p)
    p.tell(Text.of('⚒ 重铸成功：').gold().append(Text.of(choice.name).yellow().bold())
      .append(Text.of('  ' + statLine(choice.stats)).green())
      .append(Text.of('  ' + '[再来一次 ' + L.fmt(cost) + ']').gray().clickRunCommand('/sb reforge')))
    L.cmd(p.server, 'execute at ' + p.username + ' run playsound minecraft:block.anvil.use player ' + p.username + ' ~ ~ ~ 0.6 1.3')
  }

  global.SBG = { petsMenu: petsMenu, petAction: petAction, reforge: reforge, statLine: statLine }
})()
