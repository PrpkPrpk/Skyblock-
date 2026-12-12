// 樱空物语 —— 副本（地牢）、组队、职业
// 每次开本都会在 sakura:dungeon 维度里随机生成一串房间：入口 → 怪物房 × N → Boss 房。
// 清完所有怪物房，通往 Boss 房的「血之门」才会打开。击败 Boss 按评分发奖励。

(function () {
  let SB = global.SB
  let L = global.SBL
  let D = 'sakura:dungeon'
  let CELL = 16, GRID = 5, Y = 64
  let LINE = '━━━━━━━━━━━━━━━━━━━━━━━━━━'
  let MOB_NAMES = {
    'minecraft:zombie': '地牢僵尸', 'minecraft:skeleton': '地牢骷髅', 'minecraft:spider': '地牢蜘蛛',
    'minecraft:cave_spider': '剧毒蛛', 'minecraft:wither_skeleton': '凋零骷髅', 'minecraft:blaze': '狱火精灵'
  }

  let runs = {}       // runId → 副本状态
  let playerRun = {}  // 玩家名 → runId
  let parties = {}    // 队长 → [成员...]
  let invites = {}    // 被邀请者 → 队长

  function run(server, c) { return server.runCommandSilent(c) }
  function inD(c) { return 'execute in ' + D + ' run ' + c }

  // ---------- 组队 ----------
  function partyOf(name) {
    for (let leader in parties) if (parties[leader].indexOf(name) >= 0) return leader
    return null
  }
  function party(p, action, arg) {
    let name = p.username
    let server = p.server
    if (action === 'invite') {
      let target = server.getPlayer(arg)
      if (!target || arg === name) { p.tell(Text.of('找不到这个玩家。').red()); return }
      let leader = partyOf(name)
      if (leader && leader !== name) { p.tell(Text.of('只有队长可以邀请。').red()); return }
      if (!leader) parties[name] = [name]
      if (parties[name].length >= 5) { p.tell(Text.of('队伍最多 5 人。').red()); return }
      invites[arg] = name
      p.tell(Text.of('已邀请 ' + arg + '。').green())
      target.tell(Text.of(name + ' 邀请你加入队伍 ').lightPurple().append(Text.of('[接受]').green().clickRunCommand('/sb party accept')))
    } else if (action === 'accept') {
      let leader = invites[name]
      if (!leader || !parties[leader]) { p.tell(Text.of('没有待处理的邀请。').gray()); return }
      delete invites[name]
      let old = partyOf(name)
      if (old) party(p, 'leave')
      parties[leader].push(name)
      parties[leader].forEach(m => { let mp = server.getPlayer(m); if (mp) mp.tell(Text.of('✿ ' + name + ' 加入了队伍。').lightPurple()) })
    } else if (action === 'leave') {
      let leader = partyOf(name)
      if (!leader) { p.tell(Text.of('你不在队伍里。').gray()); return }
      if (leader === name) {
        parties[leader].forEach(m => { let mp = server.getPlayer(m); if (mp && m !== name) mp.tell(Text.of('队长解散了队伍。').gray()) })
        delete parties[leader]
      } else {
        parties[leader].splice(parties[leader].indexOf(name), 1)
        parties[leader].forEach(m => { let mp = server.getPlayer(m); if (mp) mp.tell(Text.of(name + ' 离开了队伍。').gray()) })
      }
      p.tell(Text.of('已离开队伍。').gray())
    } else {
      let leader = partyOf(name)
      if (!leader) p.tell(Text.of('你不在队伍里。用 /sb party invite <玩家名> 邀请别人。').gray())
      else p.tell(Text.of('队伍：').lightPurple().append(Text.of(parties[leader].join('、') + '（队长 ' + leader + '）').white()))
    }
  }

  // ---------- 菜单 ----------
  function menu(p) {
    let done = p.persistentData.getInt('sb_dg_done')
    p.tell(Text.of(LINE).darkRed())
    p.tell(Text.of('  ☠ 地牢').darkRed().bold().append(Text.of('   地牢引导人·夜：「下面可不太平哦。」').gray()))
    let cls = String(p.persistentData.getString('sb_class')) || 'berserk'
    let line = Text.of(' 职业：')
    Object.keys(SB.DUNGEON_CLASSES).forEach(k => {
      let c = SB.DUNGEON_CLASSES[k]
      let b = Text.of('[' + c.name + ']').clickRunCommand('/sb class ' + k).hover(Text.of(c.desc))
      line = line.append(k === cls ? b.yellow().bold() : b.gray()).append(Text.of(' '))
    })
    p.tell(line)
    SB.FLOORS.forEach((f, i) => {
      let lock = null
      if (i === 0 && f.req && L.skillLevel(p, f.req[0]) < f.req[1]) lock = '需要 ' + SB.SKILLS[f.req[0]].name + ' ' + L.roman(f.req[1])
      if (i > 0 && done < i) lock = '需要先通关 ' + SB.FLOORS[i - 1].name
      let t = Text.of(' ')
      if (lock) t = t.append(Text.of('[' + f.name + ']').darkGray()).append(Text.of('  🔒 ' + lock).red())
      else t = t.append(Text.of('[' + f.name + ']').red().clickRunCommand('/sb dungeon start ' + (i + 1))
        .hover(Text.of('房间 ' + f.rooms + '  怪物等级 ' + f.mobLv + '\nBoss：' + f.boss.name))).append(Text.of(done > i ? '  ✔ 已通关' : '').green())
      p.tell(t)
    })
    p.tell(Text.of(' 组队：/sb party invite <玩家名>，队长开本时全队一起进。').gray())
    p.tell(Text.of(LINE).darkRed())
  }

  // ---------- 生成 ----------
  function genPath(len) {
    for (let attempt = 0; attempt < 50; attempt++) {
      let path = [[Math.floor(Math.random() * GRID), Math.floor(Math.random() * GRID)]]
      let used = {}
      used[path[0][0] + ',' + path[0][1]] = true
      while (path.length < len) {
        let last = path[path.length - 1]
        let opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [last[0] + d[0], last[1] + d[1]])
          .filter(c => c[0] >= 0 && c[1] >= 0 && c[0] < GRID && c[1] < GRID && !used[c[0] + ',' + c[1]])
        if (opts.length === 0) break
        let n = opts[Math.floor(Math.random() * opts.length)]
        used[n[0] + ',' + n[1]] = true
        path.push(n)
      }
      if (path.length === len) return path
    }
    return null
  }

  function cellOrigin(r, c) { return { x: r.ox + c[0] * CELL, z: r.oz + c[1] * CELL } }

  function buildRoom(server, r, i) {
    let f = SB.FLOORS[r.floor]
    let o = cellOrigin(r, r.cells[i].c)
    let x0 = o.x, z0 = o.z, x1 = o.x + CELL - 1, z1 = o.z + CELL - 1
    let boss = r.cells[i].type === 'boss'
    let top = boss ? Y + 10 : Y + 6
    run(server, inD('fill ' + x0 + ' ' + (Y - 1) + ' ' + z0 + ' ' + x1 + ' ' + top + ' ' + z1 + ' ' + f.wall))
    run(server, inD('fill ' + (x0 + 1) + ' ' + Y + ' ' + (z0 + 1) + ' ' + (x1 - 1) + ' ' + (top - 1) + ' ' + (z1 - 1) + ' minecraft:air'))
    run(server, inD('fill ' + (x0 + 1) + ' ' + (Y - 1) + ' ' + (z0 + 1) + ' ' + (x1 - 1) + ' ' + (Y - 1) + ' ' + (z1 - 1) + ' ' + f.floor))
    ;[[3, 3], [12, 3], [3, 12], [12, 12]].forEach(l => {
      run(server, inD('setblock ' + (x0 + l[0]) + ' ' + (top - 1) + ' ' + (z0 + l[1]) + ' minecraft:lantern[hanging=true]'))
    })
    // 装饰：四根柱子、蜡烛、锁链、蛛网、Boss 房红毯与灵魂灯笼
    let deco = function (dx, y, dz, b) { run(server, inD('setblock ' + (x0 + dx) + ' ' + y + ' ' + (z0 + dz) + ' ' + b)) }
    ;[[2, 2], [2, 13], [13, 2], [13, 13]].forEach(c => {
      run(server, inD('fill ' + (x0 + c[0]) + ' ' + Y + ' ' + (z0 + c[1]) + ' ' + (x0 + c[0]) + ' ' + (top - 1) + ' ' + (z0 + c[1]) + ' minecraft:chiseled_stone_bricks'))
    })
    for (let k = 0; k < 4; k++) {
      deco(3 + Math.floor(Math.random() * 10), Y, 3 + Math.floor(Math.random() * 10), 'minecraft:' + ['red', 'white', 'purple', 'black'][k] + '_candle[candles=3,lit=true] keep')
    }
    for (let k = 0; k < 2; k++) {
      let cx = 4 + Math.floor(Math.random() * 8), cz = 4 + Math.floor(Math.random() * 8)
      run(server, inD('fill ' + (x0 + cx) + ' ' + (top - 3) + ' ' + (z0 + cz) + ' ' + (x0 + cx) + ' ' + (top - 1) + ' ' + (z0 + cz) + ' minecraft:chain keep'))
    }
    if (r.floor === 1 || r.floor === 2) {
      ;[[1, 1], [14, 1], [1, 14], [14, 14]].forEach(c => deco(c[0], top - 1, c[1], 'minecraft:cobweb keep'))
    }
    if (boss) {
      run(server, inD('fill ' + (x0 + 7) + ' ' + Y + ' ' + (z0 + 1) + ' ' + (x0 + 8) + ' ' + Y + ' ' + (z0 + 14) + ' minecraft:red_carpet'))
      run(server, inD('fill ' + (x0 + 1) + ' ' + Y + ' ' + (z0 + 7) + ' ' + (x0 + 14) + ' ' + Y + ' ' + (z0 + 8) + ' minecraft:red_carpet'))
      ;[[4, 4], [11, 4], [4, 11], [11, 11]].forEach(c => deco(c[0], top - 1, c[1], 'minecraft:soul_lantern[hanging=true]'))
    }
    if (r.cells[i].type === 'start') {
      run(server, inD('setblock ' + (x0 + 8) + ' ' + Y + ' ' + (z0 + 2) + ' kubejs:hub_gate'))
    }
    if (r.cells[i].secret) {
      let sx = x0 + 1 + Math.floor(Math.random() * 2) * 13, sz = z0 + 1 + Math.floor(Math.random() * 2) * 13
      run(server, inD('setblock ' + sx + ' ' + Y + ' ' + sz + ' minecraft:chest'))
      r.cells[i].secretPos = [sx, Y, sz]
    }
  }

  function doorCmd(r, a, b, block) {
    let ca = cellOrigin(r, r.cells[a].c), cb = cellOrigin(r, r.cells[b].c)
    let dx = r.cells[b].c[0] - r.cells[a].c[0], dz = r.cells[b].c[1] - r.cells[a].c[1]
    let x1, z1, x2, z2
    if (dx !== 0) {
      let wx = dx > 0 ? ca.x + CELL - 1 : ca.x
      x1 = Math.min(wx, wx + dx); x2 = Math.max(wx, wx + dx)
      z1 = ca.z + 6; z2 = ca.z + 9
    } else {
      let wz = dz > 0 ? ca.z + CELL - 1 : ca.z
      z1 = Math.min(wz, wz + dz); z2 = Math.max(wz, wz + dz)
      x1 = ca.x + 6; x2 = ca.x + 9
    }
    return inD('fill ' + x1 + ' ' + Y + ' ' + z1 + ' ' + x2 + ' ' + (Y + 3) + ' ' + z2 + ' ' + block)
  }

  function start(p, floorNo) {
    let server = p.server
    let fi = floorNo - 1
    let f = SB.FLOORS[fi]
    if (!f) return
    let leader = partyOf(p.username)
    if (leader && leader !== p.username) { p.tell(Text.of('只有队长可以开本。').red()); return }
    if (fi === 0 && f.req && L.skillLevel(p, f.req[0]) < f.req[1]) { p.tell(Text.of('需要 ' + SB.SKILLS[f.req[0]].name + ' ' + L.roman(f.req[1]) + '。').red()); return }
    if (fi > 0 && p.persistentData.getInt('sb_dg_done') < fi) { p.tell(Text.of('需要先通关 ' + SB.FLOORS[fi - 1].name + '。').red()); return }
    let members = (leader ? parties[leader] : [p.username]).filter(n => server.getPlayer(n) && !playerRun[n])
    if (members.length === 0) return

    let path = genPath(f.rooms + 2)
    if (!path) { p.tell(Text.of('地牢生成失败，再试一次。').red()); return }
    let id = server.persistentData.getInt('sb_dg_counter') + 1
    server.persistentData.putInt('sb_dg_counter', id)
    let r = {
      id: id, floor: fi, players: members, ox: (id % 200) * 512, oz: Math.floor(id / 200) * 512,
      cells: path.map((c, i) => ({ c: c, type: i === 0 ? 'start' : (i === path.length - 1 ? 'boss' : 'mob'), spawned: false, alive: 0, cleared: i === 0 })),
      start: Date.now(), deaths: 0, secrets: 0, bossOpen: false, done: false
    }
    let mobIdx = []
    r.cells.forEach((c, i) => { if (c.type === 'mob') mobIdx.push(i) })
    r.cells[mobIdx[Math.floor(Math.random() * mobIdx.length)]].secret = true
    runs[id] = r
    members.forEach(n => {
      playerRun[n] = id
      let mp = server.getPlayer(n)
      mp.persistentData.putInt('sb_run', id)
      mp.tell(Text.of('☠ 正在生成 ' + f.name + '……').gray())
    })

    let span = GRID * CELL
    run(server, inD('forceload add ' + r.ox + ' ' + r.oz + ' ' + (r.ox + span) + ' ' + (r.oz + span)))
    server.scheduleInTicks(40, () => {
      r.cells.forEach((c, i) => buildRoom(server, r, i))
      for (let i = 0; i < r.cells.length - 1; i++) {
        run(server, doorCmd(r, i, i + 1, i + 1 === r.cells.length - 1 ? 'minecraft:red_stained_glass' : 'minecraft:air'))
      }
      let s = cellOrigin(r, r.cells[0].c)
      r.members = members
      members.forEach(n => {
        let mp = server.getPlayer(n)
        if (!mp) return
        run(server, inD('tp ' + n + ' ' + (s.x + 8.5) + ' ' + Y + ' ' + (s.z + 8.5)))
        giveKit(mp)
        run(server, 'title ' + n + ' title {"text":"' + f.name + '","color":"dark_red","bold":true}')
        run(server, 'title ' + n + ' subtitle {"text":"清空所有房间，打开血之门","color":"gray"}')
      })
    })
  }

  function giveKit(p) {
    let cls = SB.DUNGEON_CLASSES[String(p.persistentData.getString('sb_class'))] || SB.DUNGEON_CLASSES.berserk
    cls.kit.forEach(k => { if (L.countItem(p, k[0]) === 0) L.giveItem(p, k[0], k[1]) })
  }

  // ---------- 刷怪 ----------
  function spawnMobs(server, r, i) {
    let f = SB.FLOORS[r.floor]
    let o = cellOrigin(r, r.cells[i].c)
    let n = 2 + r.floor + Math.floor(Math.random() * 3)
    let lv = f.mobLv
    for (let k = 0; k < n; k++) {
      let type = f.mobs[Math.floor(Math.random() * f.mobs.length)]
      let hp = Math.round(20 * (1 + 0.35 * (lv - 1)))
      let dmg = Math.round(3 * (1 + 0.2 * (lv - 1)) * 10) / 10
      let hand = type === 'minecraft:skeleton' ? '[{id:"minecraft:bow",Count:1b},{}]' :
        (type === 'minecraft:wither_skeleton' ? '[{id:"minecraft:stone_sword",Count:1b},{}]' : '[{},{}]')
      let x = o.x + 3 + Math.random() * 10, z = o.z + 3 + Math.random() * 10
      run(server, inD('summon ' + type + ' ' + x.toFixed(1) + ' ' + Y + ' ' + z.toFixed(1) +
        ' {Tags:["sbdg","sbdg_' + r.id + '_' + i + '"],PersistenceRequired:1b,CustomNameVisible:1b,' +
        'CustomName:\'{"text":"[Lv' + lv + '] ' + (MOB_NAMES[type] || '怪物') + '","color":"red"}\',' +
        'HandItems:' + hand + ',HandDropChances:[0f,0f],ForgeData:{sb_lv:' + lv + '},Health:' + hp + 'f,' +
        'Attributes:[{Name:"generic.max_health",Base:' + hp + 'd},{Name:"generic.attack_damage",Base:' + dmg + 'd},{Name:"generic.follow_range",Base:24d}]}'))
    }
    r.cells[i].alive = n
    r.cells[i].spawned = true
  }

  function spawnBoss(server, r, i) {
    let f = SB.FLOORS[r.floor]
    let b = f.boss
    let o = cellOrigin(r, r.cells[i].c)
    let hand = b.type === 'minecraft:skeleton' ? '[{id:"minecraft:bow",Count:1b},{}]' :
      (b.type === 'minecraft:wither_skeleton' ? '[{id:"minecraft:netherite_sword",Count:1b},{}]' : '[{},{}]')
    run(server, inD('summon ' + b.type + ' ' + (o.x + 8.5) + ' ' + Y + ' ' + (o.z + 8.5) +
      ' {Tags:["sb_boss","sbdg","sbdg_boss_' + r.id + '"],PersistenceRequired:1b,CustomNameVisible:1b,Glowing:1b,' +
      'CustomName:\'{"text":"☠ ' + b.name + '","color":"dark_red","bold":true}\',' +
      'HandItems:' + hand + ',HandDropChances:[0f,0f],ForgeData:{sb_lv:' + ((r.floor + 1) * 10) + ',sb_run:' + r.id + '},Health:' + b.hp + 'f,' +
      'Attributes:[{Name:"generic.max_health",Base:' + b.hp + 'd},{Name:"generic.attack_damage",Base:' + b.dmg + 'd},' +
      '{Name:"generic.knockback_resistance",Base:0.8d},{Name:"generic.follow_range",Base:32d}]}'))
    if (b.res > 0) run(server, 'effect give @e[tag=sbdg_boss_' + r.id + '] minecraft:resistance infinite ' + (b.res - 1) + ' true')
    r.cells[i].spawned = true
    r.players.forEach(n => {
      run(server, 'title ' + n + ' title {"text":"☠ ' + b.name + '","color":"dark_red","bold":true}')
      run(server, 'execute at ' + n + ' run playsound minecraft:entity.wither.spawn hostile ' + n + ' ~ ~ ~ 0.5 1')
    })
  }

  function tell(server, r, text) {
    r.players.forEach(n => { let mp = server.getPlayer(n); if (mp) mp.tell(text) })
  }

  // ---------- 结束 ----------
  function finish(server, r, success) {
    if (r.done) return
    r.done = true
    let f = SB.FLOORS[r.floor]
    if (success) {
      let rooms = r.cells.filter(c => c.type === 'mob' && c.cleared).length
      let secs = (Date.now() - r.start) / 1000
      let timeBonus = Math.max(0, Math.round(60 - Math.max(0, secs - r.cells.length * 60) / 5))
      let score = 100 + rooms * 15 + r.secrets * 30 + timeBonus - r.deaths * 20
      let grade = score >= 220 ? 'S' : (score >= 180 ? 'A' : (score >= 140 ? 'B' : 'C'))
      let mult = { S: 2, A: 1.5, B: 1.2, C: 1 }[grade]
      let rolls = { S: 3, A: 2, B: 1, C: 1 }[grade]
      r.players.forEach(n => {
        let mp = server.getPlayer(n)
        if (!mp) return
        let coins = Math.round(f.coins * mult)
        L.addCoins(mp, coins)
        L.addSkillXp(mp, 'dungeoneering', f.xp * mult)
        if (mp.persistentData.getInt('sb_dg_done') < r.floor + 1) mp.persistentData.putInt('sb_dg_done', r.floor + 1)
        let got = []
        for (let k = 0; k < rolls; k++) {
          let it = roll(SB.DUNGEON_LOOT[r.floor])
          if (global.SBX) global.SBX.giveLoot(mp, it[0], it[1], grade === 'S' ? 1 : 0)
          else L.giveItem(mp, it[0], it[1])
          got.push(it)
        }
        mp.tell(Text.of(LINE).gold())
        mp.tell(Text.of('  ✦ ' + f.name + ' 通关！  评分 ').gold().bold().append(Text.of(grade).yellow().bold()))
        mp.tell(Text.of('  用时 ' + Math.floor(secs / 60) + ' 分 ' + Math.floor(secs % 60) + ' 秒  清理房间 ' + rooms + '  秘密 ' + r.secrets + '  死亡 ' + r.deaths).gray())
        mp.tell(Text.of('  +' + L.fmt(coins) + ' 金币   +' + Math.round(f.xp * mult) + ' 地下城经验').white())
        let loot = Text.of('  宝箱：')
        got.forEach(it => { loot = loot.append(global.SBX ? global.SBX.shopName(it[0]) : Item.of(it[0]).getHoverName()).append(Text.of(' ×' + it[1] + '  ')) })
        mp.tell(loot.aqua())
        mp.tell(Text.of(LINE).gold())
        run(server, 'execute at ' + n + ' run playsound minecraft:ui.toast.challenge_complete player ' + n + ' ~ ~ ~ 1 1')
      })
      tell(server, r, Text.of('10 秒后返回主城……').gray())
    }
    server.scheduleInTicks(success ? 200 : 1, () => {
      r.players.forEach(n => {
        let mp = server.getPlayer(n)
        delete playerRun[n]
        if (mp) {
          mp.persistentData.remove('sb_run')
          if (String(mp.level.dimension) === D) global.SBW.warp(mp, 'hub')
        }
      })
      cleanup(server, r)
    })
  }

  function cleanup(server, r) {
    run(server, 'kill @e[tag=sbdg_boss_' + r.id + ']')
    r.cells.forEach((c, i) => {
      run(server, 'kill @e[tag=sbdg_' + r.id + '_' + i + ']')
      let o = cellOrigin(r, c.c)
      run(server, inD('fill ' + o.x + ' ' + (Y - 1) + ' ' + o.z + ' ' + (o.x + CELL - 1) + ' ' + (Y + 10) + ' ' + (o.z + CELL - 1) + ' minecraft:air'))
    })
    run(server, inD('kill @e[type=minecraft:item,x=' + r.ox + ',y=' + (Y - 5) + ',z=' + r.oz + ',dx=' + (GRID * CELL) + ',dy=20,dz=' + (GRID * CELL) + ']'))
    run(server, inD('forceload remove ' + r.ox + ' ' + r.oz + ' ' + (r.ox + GRID * CELL) + ' ' + (r.oz + GRID * CELL)))
    delete runs[r.id]
  }

  function roll(pool) {
    let total = 0
    pool.forEach(e => { total += e[2] })
    let x = Math.random() * total
    for (let i = 0; i < pool.length; i++) { x -= pool[i][2]; if (x <= 0) return pool[i] }
    return pool[0]
  }

  function leave(p) {
    let id = playerRun[p.username]
    let r = runs[id]
    delete playerRun[p.username]
    p.persistentData.remove('sb_run')
    global.SBW.warp(p, 'hub')
    if (!r) return
    r.players.splice(r.players.indexOf(p.username), 1)
    tell(p.server, r, Text.of(p.username + ' 离开了地牢。').gray())
    if (r.players.length === 0) finish(p.server, r, false)
  }

  // ---------- 进度检测：进入房间刷怪 ----------
  ServerEvents.tick(event => {
    let server = event.server
    if (server.tickCount % 10 !== 0) return
    Object.keys(runs).forEach(id => {
      let r = runs[id]
      if (r.done || !r.members) return
      r.players.forEach(n => {
        let mp = server.getPlayer(n)
        if (!mp || String(mp.level.dimension) !== D) return
        let cx = Math.floor((mp.x - r.ox) / CELL), cz = Math.floor((mp.z - r.oz) / CELL)
        r.cells.forEach((c, i) => {
          if (c.c[0] !== cx || c.c[1] !== cz || c.spawned) return
          if (c.type === 'mob') spawnMobs(server, r, i)
          if (c.type === 'boss' && r.bossOpen) spawnBoss(server, r, i)
        })
      })
      // 治疗职业光环
      if (server.tickCount % 100 === 0) {
        r.players.forEach(n => {
          let mp = server.getPlayer(n)
          if (mp && String(mp.persistentData.getString('sb_class')) === 'healer' && String(mp.level.dimension) === D) {
            run(server, 'execute in ' + D + ' at ' + n + ' run effect give @a[distance=..12] minecraft:regeneration 4 1 true')
          }
        })
      }
    })
  })

  // 秘密宝箱
  BlockEvents.rightClicked('minecraft:chest', event => {
    if (String(event.level.dimension) !== D) return
    let r = runs[playerRun[event.player.username]]
    if (!r) return
    let b = event.block
    r.cells.forEach(c => {
      if (c.secretPos && !c.secretFound && c.secretPos[0] === b.x && c.secretPos[1] === b.y && c.secretPos[2] === b.z) {
        c.secretFound = true
        r.secrets++
        b.set('minecraft:air')
        let it = roll(SB.DUNGEON_LOOT[r.floor])
        if (global.SBX) global.SBX.giveLoot(event.player, it[0], it[1], 0)
        else L.giveItem(event.player, it[0], it[1])
        tell(event.server, r, Text.of('✦ ' + event.player.username + ' 找到了一个秘密！（' + r.secrets + '）').aqua())
      }
    })
    event.cancel()
  })

  // 地牢里死亡：回到入口
  PlayerEvents.respawned(event => {
    let p = event.player
    let r = runs[playerRun[p.username]]
    if (!r) return
    r.deaths++
    let s = cellOrigin(r, r.cells[0].c)
    event.server.scheduleInTicks(2, () => run(event.server, inD('tp ' + p.username + ' ' + (s.x + 8.5) + ' ' + Y + ' ' + (s.z + 8.5))))
    tell(event.server, r, Text.of('☠ ' + p.username + ' 倒下了，回到入口（死亡 ' + r.deaths + '）').red())
  })

  PlayerEvents.loggedIn(event => {
    let p = event.player
    if (!p.persistentData.contains('sb_run')) return
    let id = p.persistentData.getInt('sb_run')
    if (!runs[id]) {
      p.persistentData.remove('sb_run')
      if (String(p.level.dimension) === D) event.server.scheduleInTicks(20, () => global.SBW.warp(p, 'hub'))
    } else {
      playerRun[p.username] = id
    }
  })

  // 法师的星辉法杖：发射火球
  function uuidInts(u) {
    let h = String(u).replace(/-/g, '')
    let out = []
    for (let i = 0; i < 4; i++) {
      let v = parseInt(h.substring(i * 8, i * 8 + 8), 16)
      if (v > 0x7fffffff) v -= 0x100000000
      out.push(v)
    }
    return out
  }
  ItemEvents.rightClicked('kubejs:starlight_staff', event => {
    let p = event.player
    let item = event.item.item
    if (p.cooldowns.isOnCooldown(item)) return
    p.cooldowns.addCooldown(item, 20)
    let look = p.lookAngle
    let x = p.x + look.x() * 1.5, y = p.y + p.eyeHeight + look.y() * 1.5, z = p.z + look.z() * 1.5
    let o = uuidInts(p.getStringUUID())
    run(p.server, 'execute in ' + String(p.level.dimension) + ' run summon minecraft:small_fireball ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' ' + z.toFixed(2) +
      ' {power:[' + (look.x() * 0.2).toFixed(3) + 'd,' + (look.y() * 0.2).toFixed(3) + 'd,' + (look.z() * 0.2).toFixed(3) + 'd],Owner:[I;' + o.join(',') + ']}')
    run(p.server, 'execute at ' + p.username + ' run playsound minecraft:entity.blaze.shoot player @a ~ ~ ~ 0.6 1.5')
  })

  global.SBD = {
    menu: menu, start: start, leave: leave, party: party,
    setClass: function (p, k) {
      if (!SB.DUNGEON_CLASSES[k]) return
      p.persistentData.putString('sb_class', k)
      p.tell(Text.of('职业切换为 ' + SB.DUNGEON_CLASSES[k].name + '（' + SB.DUNGEON_CLASSES[k].desc + '）').green())
    },
    // 由 sb_skills 的死亡事件调用
    onMobDeath: function (ent) {
      let tags = ent.tags
      if (!tags.contains('sbdg')) return
      let server = ent.server
      tags.forEach(tag => {
        tag = String(tag)
        let m = tag.match(/^sbdg_boss_(\d+)$/)
        if (m && runs[m[1]]) { finish(server, runs[m[1]], true); return }
        m = tag.match(/^sbdg_(\d+)_(\d+)$/)
        if (!m || !runs[m[1]]) return
        let r = runs[m[1]]
        let c = r.cells[parseInt(m[2])]
        c.alive--
        if (c.alive <= 0 && !c.cleared) {
          c.cleared = true
          let left = r.cells.filter(x => x.type === 'mob' && !x.cleared).length
          tell(server, r, Text.of('✔ 房间清理完毕' + (left > 0 ? '（还剩 ' + left + ' 间）' : '')).green())
          if (left === 0 && !r.bossOpen) {
            r.bossOpen = true
            let last = r.cells.length - 1
            run(server, doorCmd(r, last - 1, last, 'minecraft:air'))
            tell(server, r, Text.of('☠ 血之门打开了……Boss 在等着你们。').darkRed().bold())
          }
        }
      })
    }
  }
})()
