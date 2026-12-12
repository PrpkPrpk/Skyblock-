// 樱空物语 —— 拍卖行（玩家之间）与交易所（向 NPC 买材料）

(function () {
  let SB = global.SB
  let L = global.SBL
  let LINE = '━━━━━━━━━━━━━━━━━━━━━━━━━━'
  let PAGE = 8

  function loadJ(server, key, def) {
    let s = server.persistentData.getString(key)
    if (!s) return def
    try { return JSON.parse(s) } catch (e) { return def }
  }
  function saveJ(server, key, v) { server.persistentData.putString(key, JSON.stringify(v)) }

  function inHub(p) {
    if (String(p.level.dimension) === 'sakura:hub' || p.isCreative()) return true
    p.tell(Text.of('拍卖行和交易所在樱之主城。').red())
    return false
  }

  function stackOf(l) { return l.nbt ? Item.of(l.item, l.count, l.nbt) : Item.of(l.item, l.count) }

  // 给离线玩家的金币和退回物品先存起来，上线时领取
  function credit(server, name, coins, listing) {
    let p = server.getPlayer(name)
    if (p) {
      if (coins) { L.addCoins(p, coins); p.tell(Text.of('⛃ 拍卖行：你的物品卖出了，到账 ' + L.fmt(coins) + ' 金币。').gold()) }
      if (listing) { p.give(stackOf(listing)); p.tell(Text.of('拍卖行：上架的物品已退回。').gray()) }
      return
    }
    let claims = loadJ(server, 'sb_ah_claims', {})
    if (!claims[name]) claims[name] = { coins: 0, items: [] }
    claims[name].coins += coins || 0
    if (listing) claims[name].items.push(listing)
    saveJ(server, 'sb_ah_claims', claims)
  }

  function expire(server) {
    let list = loadJ(server, 'sb_ah', [])
    let now = Date.now()
    let keep = []
    list.forEach(l => { if (l.expires < now) credit(server, l.seller, 0, l); else keep.push(l) })
    if (keep.length !== list.length) saveJ(server, 'sb_ah', keep)
    return keep
  }

  function browse(p, page) {
    let list = expire(p.server)
    page = Math.max(0, page || 0)
    p.tell(Text.of(LINE).gold())
    p.tell(Text.of('  拍卖行·艾达').gold().bold().append(Text.of('   共 ' + list.length + ' 件   钱包 ' + L.fmt(L.coins(p))).gray()))
    let shown = list.slice().reverse().slice(page * PAGE, page * PAGE + PAGE)
    if (shown.length === 0) p.tell(Text.of(' 还没有人上架东西。').gray())
    shown.forEach(l => {
      let mine = l.seller === p.username
      let left = Math.max(0, Math.round((l.expires - Date.now()) / 3600000))
      let line = Text.of(' ')
      line = mine
        ? line.append(Text.of('[下架]').red().clickRunCommand('/sb ah cancel ' + l.id))
        : line.append(Text.of('[购买]').green().clickRunCommand('/sb ah buy ' + l.id).hover(Text.of('花 ' + L.fmt(l.price) + ' 金币购买')))
      p.tell(line.append(Text.of(' ')).append(stackOf(l).getHoverName()).append(Text.of(' ×' + l.count).white())
        .append(Text.of('  ' + L.fmt(l.price) + ' 金币').gold())
        .append(Text.of('  ' + l.seller + ' · 剩 ' + left + ' 小时').darkGray()))
    })
    let nav = Text.of(' ')
    if (page > 0) nav = nav.append(Text.of('[上一页]').aqua().clickRunCommand('/sb ah page ' + (page - 1))).append(Text.of(' '))
    if ((page + 1) * PAGE < list.length) nav = nav.append(Text.of('[下一页]').aqua().clickRunCommand('/sb ah page ' + (page + 1)))
    p.tell(nav)
    p.tell(Text.of(' 上架：手上拿着物品输入 /sb ah sell <价格>（手续费 ' + (SB.AH_FEE * 100) + '%，' + SB.AH_DURATION_HOURS + ' 小时后自动退回）').gray())
    p.tell(Text.of(LINE).gold())
  }

  function sell(p, price) {
    if (!inHub(p)) return
    let st = p.mainHandItem
    if (st.isEmpty()) { p.tell(Text.of('手上没有东西。').red()); return }
    if (!(price > 0)) { p.tell(Text.of('价格要大于 0。').red()); return }
    let fee = Math.max(10, Math.floor(price * SB.AH_FEE))
    if (L.coins(p) < fee) { p.tell(Text.of('上架手续费需要 ' + L.fmt(fee) + ' 金币。').red()); return }
    let server = p.server
    let list = loadJ(server, 'sb_ah', [])
    let id = server.persistentData.getInt('sb_ah_counter') + 1
    server.persistentData.putInt('sb_ah_counter', id)
    let l = { id: id, seller: p.username, item: String(st.id), count: st.count, nbt: st.nbt ? String(st.nbt.toString()) : '',
              price: price, expires: Date.now() + SB.AH_DURATION_HOURS * 3600000 }
    list.push(l)
    saveJ(server, 'sb_ah', list)
    L.addCoins(p, -fee)
    st.shrink(st.count)
    p.tell(Text.of('已上架，价格 ' + L.fmt(price) + ' 金币（手续费 ' + L.fmt(fee) + '）。').green())
  }

  function buy(p, id) {
    if (!inHub(p)) return
    let server = p.server
    let list = expire(server)
    let idx = -1
    list.forEach((l, i) => { if (l.id === id) idx = i })
    if (idx < 0) { p.tell(Text.of('这件物品已经卖掉或下架了。').red()); return }
    let l = list[idx]
    if (l.seller === p.username) { p.tell(Text.of('不能买自己的东西。').red()); return }
    if (L.coins(p) < l.price) { p.tell(Text.of('金币不够。').red()); return }
    list.splice(idx, 1)
    saveJ(server, 'sb_ah', list)
    L.addCoins(p, -l.price)
    p.give(stackOf(l))
    credit(server, l.seller, l.price, null)
    p.tell(Text.of('购买成功！').green())
  }

  function cancel(p, id) {
    let server = p.server
    let list = loadJ(server, 'sb_ah', [])
    let keep = list.filter(l => !(l.id === id && l.seller === p.username))
    if (keep.length === list.length) return
    let l = list.filter(x => x.id === id)[0]
    saveJ(server, 'sb_ah', keep)
    p.give(stackOf(l))
    p.tell(Text.of('已下架。').gray())
  }

  // ---------- 交易所 ----------
  function bazaarList() {
    let out = []
    Object.keys(SB.COLLECTIONS).forEach(k => {
      let c = SB.COLLECTIONS[k]
      out.push({ item: c.item, cat: c.cat, price: c.price * SB.BAZAAR_MARKUP })
      out.push({ item: 'kubejs:enchanted_' + k, cat: c.cat, price: c.price * SB.ENCHANTED_RATIO * SB.BAZAAR_MARKUP })
    })
    return out
  }
  let CATS = { farming: '农业', mining: '挖矿', foraging: '采集', combat: '战斗', fishing: '钓鱼' }

  function bazaar(p, cat) {
    if (!cat || !CATS[cat]) cat = 'farming'
    p.tell(Text.of(LINE).aqua())
    let head = Text.of('  交易所·商会  ').aqua().bold()
    Object.keys(CATS).forEach(c => {
      let b = Text.of('[' + CATS[c] + ']').clickRunCommand('/sb bazaar ' + c)
      head = head.append(c === cat ? b.yellow().bold() : b.gray()).append(Text.of(' '))
    })
    p.tell(head)
    bazaarList().forEach((e, i) => {
      if (e.cat !== cat) return
      p.tell(Text.of(' ').append(Item.of(e.item).getHoverName()).append(Text.of('  ' + L.fmt(e.price) + ' 金币/个  ').gold())
        .append(Text.of('[买1]').green().clickRunCommand('/sb bazaar buy ' + i + ' 1')).append(Text.of(' '))
        .append(Text.of('[买16]').green().clickRunCommand('/sb bazaar buy ' + i + ' 16')).append(Text.of(' '))
        .append(Text.of('[买64]').green().clickRunCommand('/sb bazaar buy ' + i + ' 64')))
    })
    p.tell(Text.of(' 交易所只卖不收，出售请找收购商或用 /sb sellall。').gray())
    p.tell(Text.of(LINE).aqua())
  }

  function bazaarBuy(p, idx, n) {
    if (!inHub(p)) return
    let e = bazaarList()[idx]
    if (!e || !(n > 0)) return
    let cost = e.price * n
    if (L.coins(p) < cost) { p.tell(Text.of('金币不够（需要 ' + L.fmt(cost) + '）。').red()); return }
    L.addCoins(p, -cost)
    L.giveItem(p, e.item, n)
    p.tell(Text.of('买入 ' + n + ' 个，花费 ' + L.fmt(cost) + ' 金币。').green())
  }

  PlayerEvents.loggedIn(event => {
    let p = event.player
    let server = event.server
    let claims = loadJ(server, 'sb_ah_claims', {})
    let c = claims[p.username]
    if (!c) return
    delete claims[p.username]
    saveJ(server, 'sb_ah_claims', claims)
    server.scheduleInTicks(40, () => {
      if (c.coins > 0) { L.addCoins(p, c.coins); p.tell(Text.of('⛃ 你不在线时拍卖行卖出了物品，到账 ' + L.fmt(c.coins) + ' 金币。').gold()) }
      c.items.forEach(l => p.give(stackOf(l)))
      if (c.items.length > 0) p.tell(Text.of('拍卖行：' + c.items.length + ' 件过期物品已退回。').gray())
    })
  })

  ServerEvents.tick(event => { if (event.server.tickCount % 1200 === 0) expire(event.server) })

  global.SBA = { browse: browse, sell: sell, buy: buy, cancel: cancel, bazaar: bazaar, bazaarBuy: bazaarBuy }
})()
