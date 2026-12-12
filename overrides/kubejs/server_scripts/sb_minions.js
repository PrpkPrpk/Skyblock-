// 樱空物语 —— 小人（离线也会工作的自动产出）
// 放在私人岛屿上，按真实时间累积产出；右键小人收取。破坏小人会自动收取并掉落小人本身。
// 数据存在 server.persistentData 的 sb_minions（JSON 字符串）。

(function () {
  let SB = global.SB

  function load(server) {
    let s = server.persistentData.getString('sb_minions')
    if (!s) return {}
    try { return JSON.parse(s) } catch (e) { return {} }
  }
  function save(server, m) { server.persistentData.putString('sb_minions', JSON.stringify(m)) }
  function posKey(dim, x, y, z) { return dim + '|' + x + '|' + y + '|' + z }

  function parseId(id) {
    // kubejs:minion_<key>_<tier>
    let m = String(id).match(/^kubejs:minion_(.+)_(\d)$/)
    if (!m) return null
    return { key: m[1], tier: parseInt(m[2]) }
  }

  function owned(m, owner) {
    let n = 0
    Object.keys(m).forEach(k => { if (m[k].owner === owner) n++ })
    return n
  }

  function slots(p) {
    let unique = 0
    let u = p.persistentData.getString('sb_minion_unique')
    if (u) unique = u.split(',').length
    return Math.min(SB.MINION_MAX_SLOTS, SB.MINION_BASE_SLOTS + Math.floor(unique / 4))
  }

  function markUnique(p, key, tier) {
    let u = p.persistentData.getString('sb_minion_unique')
    let list = u ? u.split(',') : []
    let id = key + tier
    if (list.indexOf(id) < 0) {
      list.push(id)
      p.persistentData.putString('sb_minion_unique', list.join(','))
      if (list.length % 4 === 0) p.tell(Text.of('✦ 解锁了新的小人位！现在可以放 ' + slots(p) + ' 个小人。').green())
    }
  }

  // 计算目前积攒的产出（不修改数据）
  function pending(rec) {
    let cfg = SB.MINION_TIERS[rec.tier - 1]
    let col = SB.COLLECTIONS[rec.key]
    let actions = Math.floor((Date.now() - rec.last) / 1000 / cfg.interval)
    let amount = actions * (col.yield || 1)
    return Math.min(amount, cfg.storage)
  }

  function collect(server, p, k, rec) {
    let n = pending(rec)
    let col = SB.COLLECTIONS[rec.key]
    let cfg = SB.MINION_TIERS[rec.tier - 1]
    if (n <= 0) return 0
    global.SBL.giveItem(p, col.item, n)
    global.SBL.addCollection(p, rec.key, n)
    // 已满：从现在重新计时；未满：保留余下的进度
    if (n >= cfg.storage) rec.last = Date.now()
    else rec.last += Math.floor(n / (col.yield || 1)) * cfg.interval * 1000
    return n
  }

  global.SBM = {
    register: function (server, dim, x, y, z, key, tier, owner) {
      let m = load(server)
      m[posKey(dim, x, y, z)] = { key: key, tier: tier, owner: owner, last: Date.now() }
      save(server, m)
    },
    list: function (server, owner) {
      let m = load(server)
      let out = []
      Object.keys(m).forEach(k => { if (m[k].owner === owner) out.push({ pos: k, rec: m[k], pending: pending(m[k]) }) })
      return out
    },
    slots: slots
  }

  BlockEvents.placed(event => {
    let info = parseId(event.block.id)
    if (!info) return
    let p = event.player
    if (!p) return
    let dim = String(event.level.dimension)
    if (dim !== 'minecraft:overworld') {
      p.tell(Text.of('小人只能放在你的私人岛屿上哦。').red())
      event.cancel()
      return
    }
    let server = event.server
    let m = load(server)
    if (owned(m, p.username) >= slots(p)) {
      p.tell(Text.of('小人位已满（' + slots(p) + '）。合成更多种类/等级的小人可以解锁新小人位。').red())
      event.cancel()
      return
    }
    m[posKey(dim, event.block.x, event.block.y, event.block.z)] = { key: info.key, tier: info.tier, owner: p.username, last: Date.now() }
    save(server, m)
    markUnique(p, info.key, info.tier)
    let col = SB.COLLECTIONS[info.key]
    let cfg = SB.MINION_TIERS[info.tier - 1]
    p.tell(Text.of('✿ 小人·' + col.name + ' ' + global.SBL.roman(info.tier) + ' 开始工作啦！').lightPurple()
      .append(Text.of('（每 ' + cfg.interval + ' 秒产出，最多存 ' + cfg.storage + ' 个，离线也会工作）').gray()))
  })

  BlockEvents.rightClicked(event => {
    let info = parseId(event.block.id)
    if (!info) return
    if (event.hand != 'MAIN_HAND') return
    let server = event.server
    let p = event.player
    let m = load(server)
    let k = posKey(String(event.level.dimension), event.block.x, event.block.y, event.block.z)
    let rec = m[k]
    if (!rec) {
      // 旧数据或手动放置：补登记
      rec = { key: info.key, tier: info.tier, owner: p.username, last: Date.now() }
      m[k] = rec
    }
    let col = SB.COLLECTIONS[rec.key]
    let cfg = SB.MINION_TIERS[rec.tier - 1]
    let n = collect(server, p, k, rec)
    save(server, m)
    if (n > 0) {
      p.tell(Text.of('从小人·' + col.name + ' 那里收取了 ').lightPurple().append(Text.of(n + ' 个' + col.name).yellow()))
      server.runCommandSilent('execute at ' + p.username + ' run playsound minecraft:entity.item.pickup player ' + p.username + ' ~ ~ ~ 1 1')
    } else {
      let left = cfg.interval - Math.floor((Date.now() - rec.last) / 1000) % cfg.interval
      p.tell(Text.of('小人·' + col.name + ' ' + global.SBL.roman(rec.tier) + '：「主人，还在努力中～」').lightPurple()
        .append(Text.of('（' + left + ' 秒后产出）').gray()))
    }
    event.cancel()
  })

  BlockEvents.broken(event => {
    let info = parseId(event.block.id)
    if (!info) return
    let server = event.server
    let m = load(server)
    let k = posKey(String(event.level.dimension), event.block.x, event.block.y, event.block.z)
    let rec = m[k]
    if (rec && event.player) collect(server, event.player, k, rec)
    delete m[k]
    save(server, m)
  })
})()
