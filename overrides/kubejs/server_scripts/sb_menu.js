// 樱空物语 —— /sb 菜单、商店、出售、银行、精炼、NPC

(function () {
  let SB = global.SB
  let L = global.SBL
  let LINE = '━━━━━━━━━━━━━━━━━━━━━━━━━━'

  function btn(label, command, hover) {
    let t = Text.of('[' + label + ']').clickRunCommand(command)
    if (hover) t = t.hover(Text.of(hover))
    return t
  }
  function sp() { return Text.of(' ') }

  // ---------- 主菜单 ----------
  function menu(p) {
    p.tell(Text.of(LINE).lightPurple())
    p.tell(Text.of('        ✿ 樱之魔导书 ✿').lightPurple().bold())
    p.tell(Text.of(' 钱包 ').gray().append(Text.of(L.fmt(L.coins(p)) + ' 金币').gold())
      .append(Text.of('   银行 ').gray()).append(Text.of(L.fmt(L.bank(p))).gold())
      .append(Text.of('   位置 ').gray()).append(Text.of(L.region(p)).lightPurple()))
    p.tell(Text.of(' ').append(btn('⚔ 技能', '/sb skills', '查看四项技能等级和加成').aqua()).append(sp())
      .append(btn('✦ 收集', '/sb collections', '查看收集进度和解锁').yellow()).append(sp())
      .append(btn('✿ 小人', '/sb minions', '查看你的小人').lightPurple()).append(sp())
      .append(btn('⏣ 传送', '/sb warp', '前往各个区域').green()))
    p.tell(Text.of(' ').append(btn('⛃ 出售手上物品', '/sb sell', '把主手的整组物品卖给 NPC').gold()).append(sp())
      .append(btn('⛃ 一键出售', '/sb sellall', '卖掉背包里所有收集类物品').gold()).append(sp())
      .append(btn('✧ 一键精炼', '/sb compact', '160 个原材料 → 1 个精炼物品（收集 II 解锁）').aqua()).append(sp())
      .append(btn('银行', '/sb bank', '存钱取钱，存进银行的钱死亡不会丢').gold()))
    p.tell(Text.of(' ').append(btn('❤ 属性', '/sb stats', '查看全部属性和来源').red()).append(sp())
      .append(btn('🐾 宠物', '/sb pets', '装备宠物、升阶').lightPurple()).append(sp())
      .append(btn('⚔ 讨伐', '/sb slayer', '接讨伐任务').red()).append(sp())
      .append(btn('☠ 地牢', '/sb dungeon', '副本、职业、组队').darkRed()).append(sp())
      .append(btn('拍卖行', '/sb ah', '玩家之间买卖').gold()).append(sp())
      .append(btn('交易所', '/sb bazaar', '直接买材料').aqua()).append(sp())
      .append(btn('⚒ 强化', '/sb forge', '主手拿着装备：升星、附魔、宝石、强化书、升阶、分解').gold()))
    p.tell(Text.of(LINE).lightPurple())
  }

  // ---------- 属性 ----------
  function stats(p) {
    let t = L.recalcStats(p)
    let N = SB.STAT_NAMES
    p.tell(Text.of(LINE).red())
    p.tell(Text.of('  ❤ 我的属性').red().bold())
    let row = function (k, v, pct) { return Text.of(' ' + N[k] + ' ').white().append(Text.of(String(Math.round(v * 10) / 10) + (pct ? '%' : '')).yellow()) }
    p.tell(row('health', Math.ceil(p.maxHealth)).append(Text.of('（技能/宠物/饰品 +' + (Math.round(t.health * 10) / 10) + '）').darkGray()))
    p.tell(row('defense', t.defense).append(Text.of('   受到伤害 ×' + (Math.round(10000 / (100 + t.defense)) / 100)).darkGray()))
    p.tell(row('strength', t.strength).append(Text.of('   伤害 +' + Math.round(t.strength) + '%').darkGray()))
    p.tell(row('crit_chance', t.crit_chance, true))
    p.tell(row('crit_damage', t.crit_damage, true))
    p.tell(row('speed', t.speed, true))
    p.tell(row('sea_chance', t.sea_chance, true))
    p.tell(row('intelligence', t.intelligence || 0).append(Text.of('   最大魔力 ' + Math.floor(100 + (t.intelligence || 0)) + '，技能伤害 +' + Math.round(t.intelligence || 0) + '%').darkGray()))
    p.tell(row('magic_find', t.magic_find || 0).append(Text.of('   提高装备掉落率和稀有度').darkGray()))
    p.tell(row('mining_fortune', t.mining_fortune || 0).append(Text.of('   星辉矿洞里额外矿物').darkGray()))
    p.tell(row('farming_fortune', t.farming_fortune || 0).append(Text.of('   麦浪原野里额外作物').darkGray()))
    p.tell(Text.of(' 战斗等级怪物伤害加成 +' + Math.round(t.dmgbonus) + '%').gray())
    let pet = L.activePet(p)
    if (pet) p.tell(Text.of(' 宠物：' + SB.PETS[pet.type].name + ' Lv' + L.petLevel(pet.xp)).lightPurple())
    let accs = []
    for (let i = 0; i < 36; i++) {
      let id = String(p.inventory.getItem(i).id)
      if (id.indexOf('kubejs:acc_') === 0 && SB.ACCESSORIES[id.substring(11)] && accs.indexOf(SB.ACCESSORIES[id.substring(11)].name) < 0) accs.push(SB.ACCESSORIES[id.substring(11)].name)
    }
    p.tell(Text.of(' 饰品（' + accs.length + '）：' + (accs.length ? accs.join('、') : '无，放在背包里就会生效')).aqua())
    p.tell(Text.of(' ').append(btn('返回', '/sb').gray()))
    p.tell(Text.of(LINE).red())
  }

  // ---------- 技能 ----------
  function skills(p) {
    p.tell(Text.of(LINE).aqua())
    p.tell(Text.of('  ⚔ 技能').aqua().bold())
    Object.keys(SB.SKILLS).forEach(key => {
      let s = SB.SKILLS[key]
      let info = L.skillInfo(p, key)
      let progress = info.need > 0 ? (L.fmt(info.into) + '/' + L.fmt(info.need)) : '已满级'
      p.tell(Text.of(' ' + s.icon + ' ' + s.name + ' ' + L.roman(info.level)).white().bold()
        .append(Text.of('  ' + L.bar(info.into, info.need, 20) + ' ').darkAqua())
        .append(Text.of(progress).gray())
        .append(Text.of('   ' + s.statName + ' +' + (info.level * s.per)).green()))
    })
    p.tell(Text.of(' 战斗等级另外每级 +2% 怪物伤害。地下城等级只在副本里生效。').gray())
    p.tell(Text.of(' ').append(btn('返回', '/sb').gray()))
    p.tell(Text.of(LINE).aqua())
  }

  // ---------- 收集 ----------
  let CAT_NAMES = { farming: '农业', mining: '挖矿', foraging: '采集', combat: '战斗', fishing: '钓鱼' }
  function collections(p, cat) {
    p.tell(Text.of(LINE).yellow())
    let head = Text.of('  ✦ 收集  ').gold().bold()
    Object.keys(CAT_NAMES).forEach(c => {
      let b = btn(CAT_NAMES[c], '/sb collections ' + c)
      head = head.append(c === cat ? b.yellow().bold() : b.gray()).append(sp())
    })
    p.tell(head)
    if (!cat) cat = 'farming'
    Object.keys(SB.COLLECTIONS).forEach(key => {
      let col = SB.COLLECTIONS[key]
      if (col.cat !== cat) return
      let n = L.collection(p, key)
      let tier = L.collectionTier(p, key)
      if (n === 0) {
        p.tell(Text.of(' ？？？').darkGray().append(Text.of('  （还没获得过）').darkGray()))
        return
      }
      let next = SB.COLLECTION_TIERS[tier]
      let line = Text.of(' ' + col.name + ' ' + L.roman(tier)).yellow().bold()
      if (next) {
        let prev = tier > 0 ? SB.COLLECTION_TIERS[tier - 1] : 0
        line = line.append(Text.of('  ' + L.bar(n - prev, next - prev, 15) + ' ').gold())
          .append(Text.of(L.fmt(n) + '/' + L.fmt(next)).gray())
        let hover = '下一级 ' + col.name + ' ' + L.roman(tier + 1) + ' 奖励：\n' + L.tierRewards(key, tier + 1).join('\n')
        line = line.hover(Text.of(hover))
      } else {
        line = line.append(Text.of('  已满级 ' + L.fmt(n)).green())
      }
      p.tell(line)
    })
    p.tell(Text.of(' 把鼠标移到每一行上可以看到下一级奖励。').gray().append(sp()).append(btn('返回', '/sb').gray()))
    p.tell(Text.of(LINE).yellow())
  }

  // ---------- 小人 ----------
  function minions(p) {
    let list = global.SBM.list(p.server, p.username)
    p.tell(Text.of(LINE).lightPurple())
    p.tell(Text.of('  ✿ 我的小人  ').lightPurple().bold().append(Text.of(list.length + '/' + global.SBM.slots(p) + ' 个小人位').gray()))
    if (list.length === 0) p.tell(Text.of(' 还没有小人。收集 I 级会解锁对应小人的配方（8 个材料围住一把木制工具）。').gray())
    list.forEach(m => {
      let col = SB.COLLECTIONS[m.rec.key]
      let cfg = SB.MINION_TIERS[m.rec.tier - 1]
      let pos = m.pos.split('|')
      p.tell(Text.of(' 小人·' + col.name + ' ' + L.roman(m.rec.tier)).white()
        .append(Text.of('  @ ' + pos[1] + ', ' + pos[2] + ', ' + pos[3]).darkGray())
        .append(Text.of('  待收取 ' + m.pending + '/' + cfg.storage).yellow()))
    })
    p.tell(Text.of(' 每多合成 4 种不同的小人（种类或等级），小人位 +1，最多 ' + SB.MINION_MAX_SLOTS + ' 个。').gray())
    p.tell(Text.of(' ').append(btn('返回', '/sb').gray()))
    p.tell(Text.of(LINE).lightPurple())
  }

  // ---------- 传送 ----------
  function warpMenu(p) {
    p.tell(Text.of(LINE).green())
    p.tell(Text.of('  ⏣ 传送').green().bold())
    Object.keys(SB.WARPS).forEach(k => {
      let w = SB.WARPS[k]
      let ok = !w.req || L.skillLevel(p, w.req[0]) >= w.req[1]
      let req = w.req ? ('需要 ' + SB.SKILLS[w.req[0]].name + ' ' + L.roman(w.req[1])) : '随时可去'
      if (w.pass && !p.persistentData.getBoolean('sb_pass_' + w.pass)) req += '，需要' + SB.PASSES[w.pass].name + '（' + L.fmt(SB.PASSES[w.pass].cost) + ' 金币）'
      let line = Text.of(' ')
      if (ok) line = line.append(btn(w.name, '/sb warp ' + k, req).green())
      else line = line.append(Text.of('[' + w.name + ']').darkGray()).append(Text.of('  🔒 ' + req).red())
      p.tell(line)
    })
    p.tell(Text.of(' ').append(btn('返回', '/sb').gray()))
    p.tell(Text.of(LINE).green())
  }

  // ---------- 商店 ----------
  function shop(p, id) {
    let s = SB.SHOPS[id]
    if (!s) return
    p.tell(Text.of(LINE).gold())
    p.tell(Text.of('  ' + s.name).gold().bold().append(Text.of('   钱包 ' + L.fmt(L.coins(p)) + ' 金币').gray()))
    s.items.forEach((it, i) => {
      let nameT = global.SBX ? global.SBX.shopName(it[0]) : Item.of(it[0]).getHoverName()
      p.tell(Text.of(' ').append(btn('购买', '/sb buy ' + id + ' ' + i, '点击花 ' + it[2] + ' 金币购买').green())
        .append(Text.of(' ')).append(nameT).append(Text.of(' ×' + it[1]).white())
        .append(Text.of('  ' + L.fmt(it[2]) + ' 金币').gold()))
    })
    p.tell(Text.of(' ').append(btn('⛃ 出售手上物品', '/sb sell').gold()).append(sp()).append(btn('⛃ 一键出售', '/sb sellall').gold()))
    p.tell(Text.of(LINE).gold())
  }

  function buy(p, id, idx) {
    let s = SB.SHOPS[id]
    if (!s || !s.items[idx]) return
    let it = s.items[idx]
    if (L.coins(p) < it[2]) { p.tell(Text.of('金币不够（需要 ' + L.fmt(it[2]) + '）。').red()); return }
    L.addCoins(p, -it[2])
    if (global.SBX && (it[0].indexOf('gear:') === 0 || it[0].indexOf('book:') === 0)) global.SBX.giveLoot(p, it[0], it[1], -9)
    else L.giveItem(p, it[0], it[1])
    p.tell(Text.of('购买成功，花费 ' + L.fmt(it[2]) + ' 金币。').green())
    L.cmd(p.server, 'execute at ' + p.username + ' run playsound minecraft:entity.experience_orb.pickup player ' + p.username + ' ~ ~ ~ 1 1.5')
  }

  function sellHeld(p) {
    let st = p.mainHandItem
    if (st.isEmpty()) { p.tell(Text.of('手上没有东西。').red()); return }
    if (global.SBX && global.SBX.gearOf(st)) { global.SBX.forgeAction(p, 'sell'); return }
    let price = L.sellPrice(String(st.id))
    if (price <= 0) { p.tell(Text.of('收购商不收这个。').red()); return }
    let n = st.count
    let total = price * n
    st.shrink(n)
    L.addCoins(p, total)
    p.tell(Text.of('卖出 ' + n + ' 个，获得 ').green().append(Text.of(L.fmt(total) + ' 金币').gold()))
  }

  function sellAll(p) {
    let inv = p.inventory
    let total = 0, count = 0
    for (let i = 0; i < 36; i++) {
      let st = inv.getItem(i)
      if (st.isEmpty()) continue
      let id = String(st.id)
      let price = L.sellPrice(id)
      // 只自动卖收集类物品和精炼物品
      if (price > 0 && (id.indexOf('kubejs:enchanted_') === 0 || isCollectionItem(id))) {
        total += price * st.count
        count += st.count
        st.shrink(st.count)
      }
    }
    if (count === 0) { p.tell(Text.of('背包里没有可以一键出售的收集物品。').gray()); return }
    L.addCoins(p, total)
    p.tell(Text.of('一键出售了 ' + count + ' 个物品，获得 ').green().append(Text.of(L.fmt(total) + ' 金币').gold()))
  }
  function isCollectionItem(id) {
    for (let k in SB.COLLECTIONS) if (SB.COLLECTIONS[k].item === id) return true
    return false
  }

  function compact(p) {
    let made = []
    Object.keys(SB.COLLECTIONS).forEach(key => {
      if (!p.stages.has('sbc_' + key + '_2')) return
      let col = SB.COLLECTIONS[key]
      let have = L.countItem(p, col.item)
      let n = Math.floor(have / SB.ENCHANTED_RATIO)
      if (n <= 0) return
      L.removeItem(p, col.item, n * SB.ENCHANTED_RATIO)
      L.giveItem(p, 'kubejs:enchanted_' + key, n)
      made.push('精炼' + col.name + ' ×' + n)
    })
    if (made.length === 0) p.tell(Text.of('没有可以精炼的材料（需要对应收集 II，且背包里有 ' + SB.ENCHANTED_RATIO + ' 个以上）。').gray())
    else p.tell(Text.of('✧ 精炼完成：').aqua().append(Text.of(made.join('，')).white()))
  }

  // ---------- 银行 ----------
  function bankMenu(p) {
    p.tell(Text.of(LINE).gold())
    p.tell(Text.of('  银行·诗织').gold().bold().append(Text.of('  「存在这里的金币，就算倒下也不会丢哦。」').gray()))
    p.tell(Text.of(' 钱包 ' + L.fmt(L.coins(p)) + '   银行 ' + L.fmt(L.bank(p))).yellow())
    p.tell(Text.of(' ').append(btn('全部存入', '/sb deposit all').green()).append(sp())
      .append(btn('存一半', '/sb deposit half').green()).append(sp())
      .append(btn('全部取出', '/sb withdraw all').aqua()).append(sp())
      .append(btn('取一半', '/sb withdraw half').aqua()))
    p.tell(Text.of(LINE).gold())
  }
  function moveMoney(p, dir, arg) {
    let from = dir === 'deposit' ? L.coins(p) : L.bank(p)
    let amt = arg === 'all' ? from : (arg === 'half' ? Math.floor(from / 2) : parseInt(arg))
    if (!(amt > 0) || amt > from) { p.tell(Text.of('金额不对。').red()); return }
    let d = p.persistentData
    if (dir === 'deposit') { L.addCoins(p, -amt); d.putDouble('sb_bank', L.bank(p) + amt) }
    else { d.putDouble('sb_bank', L.bank(p) - amt); L.addCoins(p, amt) }
    p.tell(Text.of((dir === 'deposit' ? '存入 ' : '取出 ') + L.fmt(amt) + ' 金币。').green())
  }

  function forgeHere(p) {
    if (String(p.level.dimension) === 'sakura:hub' || p.isCreative()) return true
    p.tell(Text.of('强化台在樱之主城的铁匠·锻那里。').red())
    return false
  }

  global.SBUI = { menu: menu, shop: shop, bankMenu: bankMenu, warpMenu: warpMenu }

  // ---------- 命令 ----------
  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    let P = function (fn) {
      return ctx => {
        let p = ctx.source.player
        if (!p) return 0
        fn(p, ctx)
        return 1
      }
    }
    let word = function (ctx, name) { return String(Arguments.WORD.getResult(ctx, name)) }
    let num = function (ctx, name) { return Number(Arguments.INTEGER.getResult(ctx, name)) }

    event.register(Commands.literal('sb')
      .executes(P(p => menu(p)))
      .then(Commands.literal('skills').executes(P(p => skills(p))))
      .then(Commands.literal('collections')
        .executes(P(p => collections(p, null)))
        .then(Commands.argument('cat', Arguments.WORD.create(event)).executes(P((p, ctx) => collections(p, word(ctx, 'cat'))))))
      .then(Commands.literal('minions').executes(P(p => minions(p))))
      .then(Commands.literal('warp')
        .executes(P(p => warpMenu(p)))
        .then(Commands.argument('dest', Arguments.WORD.create(event)).executes(P((p, ctx) => global.SBW.warp(p, word(ctx, 'dest'))))))
      .then(Commands.literal('shop')
        .then(Commands.argument('id', Arguments.WORD.create(event)).executes(P((p, ctx) => {
          if (String(p.level.dimension) !== 'sakura:hub' && !p.isCreative()) { p.tell(Text.of('商店在樱之主城。').red()); return }
          shop(p, word(ctx, 'id'))
        }))))
      .then(Commands.literal('buy')
        .then(Commands.argument('id', Arguments.WORD.create(event))
          .then(Commands.argument('idx', Arguments.INTEGER.create(event)).executes(P((p, ctx) => {
            if (String(p.level.dimension) !== 'sakura:hub' && !p.isCreative()) { p.tell(Text.of('商店在樱之主城。').red()); return }
            buy(p, word(ctx, 'id'), num(ctx, 'idx'))
          })))))
      .then(Commands.literal('sell').executes(P(p => sellHeld(p))))
      .then(Commands.literal('sellall').executes(P(p => sellAll(p))))
      .then(Commands.literal('compact').executes(P(p => compact(p))))
      .then(Commands.literal('bank').executes(P(p => bankMenu(p))))
      .then(Commands.literal('deposit').then(Commands.argument('amount', Arguments.WORD.create(event)).executes(P((p, ctx) => moveMoney(p, 'deposit', word(ctx, 'amount'))))))
      .then(Commands.literal('withdraw').then(Commands.argument('amount', Arguments.WORD.create(event)).executes(P((p, ctx) => moveMoney(p, 'withdraw', word(ctx, 'amount'))))))
      .then(Commands.literal('stats').executes(P(p => stats(p))))
      .then(Commands.literal('forge')
        .executes(P(p => { if (forgeHere(p)) global.SBX.forgeMenu(p) }))
        .then(Commands.literal('star').executes(P(p => { if (forgeHere(p)) { global.SBX.forgeAction(p, 'star'); global.SBX.forgeMenu(p) } })))
        .then(Commands.literal('hpb').executes(P(p => { if (forgeHere(p)) { global.SBX.forgeAction(p, 'hpb'); global.SBX.forgeMenu(p) } })))
        .then(Commands.literal('recomb').executes(P(p => { if (forgeHere(p)) { global.SBX.forgeAction(p, 'recomb'); global.SBX.forgeMenu(p) } })))
        .then(Commands.literal('salvage').executes(P(p => { if (forgeHere(p)) global.SBX.forgeAction(p, 'salvage') })))
        .then(Commands.literal('sell').executes(P(p => { if (forgeHere(p)) global.SBX.forgeAction(p, 'sell') })))
        .then(Commands.literal('ench').then(Commands.argument('i', Arguments.INTEGER.create(event)).executes(P((p, ctx) => { if (forgeHere(p)) { global.SBX.forgeAction(p, 'ench', num(ctx, 'i')); global.SBX.forgeMenu(p) } }))))
        .then(Commands.literal('gem').then(Commands.argument('i', Arguments.INTEGER.create(event)).executes(P((p, ctx) => { if (forgeHere(p)) { global.SBX.forgeAction(p, 'gem', num(ctx, 'i')); global.SBX.forgeMenu(p) } }))))
        .then(Commands.literal('ungem').then(Commands.argument('i', Arguments.INTEGER.create(event)).executes(P((p, ctx) => { if (forgeHere(p)) { global.SBX.forgeAction(p, 'ungem', num(ctx, 'i')); global.SBX.forgeMenu(p) } })))))
      .then(Commands.literal('pass').then(Commands.argument('key', Arguments.WORD.create(event)).executes(P((p, ctx) => global.SBW.buyPass(p, word(ctx, 'key'))))))
      .then(Commands.literal('pets').executes(P(p => global.SBG.petsMenu(p))))
      .then(Commands.literal('pet')
        .then(Commands.literal('unequip').executes(P(p => global.SBG.petAction(p, 'unequip', 0))))
        .then(Commands.literal('upgrade').executes(P(p => global.SBG.petAction(p, 'upgrade', 0))))
        .then(Commands.literal('equip').then(Commands.argument('i', Arguments.INTEGER.create(event)).executes(P((p, ctx) => global.SBG.petAction(p, 'equip', num(ctx, 'i'))))))
        .then(Commands.literal('take').then(Commands.argument('i', Arguments.INTEGER.create(event)).executes(P((p, ctx) => global.SBG.petAction(p, 'take', num(ctx, 'i')))))))
      .then(Commands.literal('reforge').executes(P(p => {
        if (String(p.level.dimension) !== 'sakura:hub' && !p.isCreative()) { p.tell(Text.of('铁匠在樱之主城。').red()); return }
        global.SBG.reforge(p)
      })))
      .then(Commands.literal('slayer')
        .executes(P(p => global.SBS.menu(p)))
        .then(Commands.literal('cancel').executes(P(p => global.SBS.cancel(p))))
        .then(Commands.literal('start').then(Commands.argument('type', Arguments.WORD.create(event))
          .then(Commands.argument('tier', Arguments.INTEGER.create(event)).executes(P((p, ctx) => {
            if (String(p.level.dimension) !== 'sakura:hub' && !p.isCreative()) { p.tell(Text.of('去主城找讨伐者·茜接任务。').red()); return }
            global.SBS.start(p, word(ctx, 'type'), num(ctx, 'tier'))
          }))))))
      .then(Commands.literal('dungeon')
        .executes(P(p => global.SBD.menu(p)))
        .then(Commands.literal('leave').executes(P(p => global.SBD.leave(p))))
        .then(Commands.literal('start').then(Commands.argument('floor', Arguments.INTEGER.create(event)).executes(P((p, ctx) => {
          if (String(p.level.dimension) !== 'sakura:hub' && !p.isCreative()) { p.tell(Text.of('地牢入口在樱之主城（找地牢引导人·夜）。').red()); return }
          global.SBD.start(p, num(ctx, 'floor'))
        })))))
      .then(Commands.literal('class').then(Commands.argument('k', Arguments.WORD.create(event)).executes(P((p, ctx) => global.SBD.setClass(p, word(ctx, 'k'))))))
      .then(Commands.literal('party')
        .executes(P(p => global.SBD.party(p, 'list')))
        .then(Commands.literal('accept').executes(P(p => global.SBD.party(p, 'accept'))))
        .then(Commands.literal('leave').executes(P(p => global.SBD.party(p, 'leave'))))
        .then(Commands.literal('invite').then(Commands.argument('name', Arguments.WORD.create(event)).executes(P((p, ctx) => global.SBD.party(p, 'invite', word(ctx, 'name')))))))
      .then(Commands.literal('ah')
        .executes(P(p => global.SBA.browse(p, 0)))
        .then(Commands.literal('page').then(Commands.argument('n', Arguments.INTEGER.create(event)).executes(P((p, ctx) => global.SBA.browse(p, num(ctx, 'n'))))))
        .then(Commands.literal('sell').then(Commands.argument('price', Arguments.INTEGER.create(event)).executes(P((p, ctx) => global.SBA.sell(p, num(ctx, 'price'))))))
        .then(Commands.literal('buy').then(Commands.argument('id', Arguments.INTEGER.create(event)).executes(P((p, ctx) => global.SBA.buy(p, num(ctx, 'id'))))))
        .then(Commands.literal('cancel').then(Commands.argument('id', Arguments.INTEGER.create(event)).executes(P((p, ctx) => global.SBA.cancel(p, num(ctx, 'id')))))))
      .then(Commands.literal('bazaar')
        .executes(P(p => global.SBA.bazaar(p, null)))
        .then(Commands.literal('buy').then(Commands.argument('i', Arguments.INTEGER.create(event))
          .then(Commands.argument('n', Arguments.INTEGER.create(event)).executes(P((p, ctx) => global.SBA.bazaarBuy(p, num(ctx, 'i'), num(ctx, 'n')))))))
        .then(Commands.argument('cat', Arguments.WORD.create(event)).executes(P((p, ctx) => global.SBA.bazaar(p, word(ctx, 'cat'))))))
    )
  })

  // 右键魔导书打开菜单
  ItemEvents.rightClicked('kubejs:sb_menu', event => {
    menu(event.player)
    event.cancel()
  })

  // 右键主城 NPC
  ItemEvents.entityInteracted(event => {
    let t = event.target
    if (!t || !t.tags.contains('sb_npc')) return
    // 注意：KubeJS 6 里 event.cancel() 会直接结束这个函数，所以必须放在最后
    if (event.hand != 'MAIN_HAND') { event.cancel(); return }
    let p = event.player
    let tags = t.tags
    let id = null
    tags.forEach(tag => { tag = String(tag); if (tag.indexOf('sb_npc_') === 0) id = tag.substring(7) })
    if (!id) return
    if (SB.SHOPS[id]) shop(p, id)
    else if (id === 'bank') bankMenu(p)
    else if (id === 'warp') warpMenu(p)
    else if (id === 'smith') {
      if (global.SBX && global.SBX.gearOf(p.mainHandItem)) global.SBX.forgeMenu(p)
      else p.tell(Text.of('铁匠·锻：「主手拿着武器或盔甲，点这里重铸 → 」').gold().append(Text.of('[重铸]').yellow().clickRunCommand('/sb reforge')))
    }
    else if (id === 'slayer') global.SBS.menu(p)
    else if (id === 'dungeon') global.SBD.menu(p)
    else if (id === 'auction') global.SBA.browse(p, 0)
    else if (id === 'bazaar') global.SBA.bazaar(p, null)
    else if (id === 'sell') {
      p.tell(Text.of('收购商·奈奈：「要卖东西吗？拿在手上点我，或者一键出售～」').lightPurple())
      sellHeld(p)
    }
    event.cancel()
  })
})()
