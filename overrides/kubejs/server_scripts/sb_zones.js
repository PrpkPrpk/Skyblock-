// 樱空物语 —— 墓园、六层矿洞、农场小怪、贵金属与素材掉落（global.SBZ）

(function () {
  let SB = global.SB
  let L = global.SBL
  let LivingEntity = Java.loadClass('net.minecraft.world.entity.LivingEntity')
  let AABB = Java.loadClass('net.minecraft.world.phys.AABB')

  function run(server, c) { return server.runCommandSilent(c) }
  function inDim(dim, c) { return 'execute in ' + dim + ' run ' + c }
  function pickW(list, wIdx) {
    let total = 0
    list.forEach(e => { total += e[wIdx] })
    let x = Math.random() * total
    for (let i = 0; i < list.length; i++) { x -= list[i][wIdx]; if (x <= 0) return list[i] }
    return list[list.length - 1]
  }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)) }

  // ================= 墓园 =================
  let GD = 'sakura:graveyard'
  function buildGraveyard(server) {
    let f = function (a, b) { run(server, inDim(GD, 'fill ' + a + ' ' + b)) }
    let s = function (a, b) { run(server, inDim(GD, 'setblock ' + a + ' ' + b)) }
    for (let i = 0; i < 8; i++) {
      let r = 28 - i * 3
      f((-r) + ' ' + (63 - i) + ' ' + (-r) + ' ' + r + ' ' + (63 - i) + ' ' + r, i < 2 ? 'minecraft:dirt' : (i < 5 ? 'minecraft:stone' : 'minecraft:deepslate'))
    }
    f('-28 64 -28 28 64 28', 'minecraft:grass_block')
    let soils = ['minecraft:podzol', 'minecraft:coarse_dirt', 'minecraft:rooted_dirt', 'minecraft:mud', 'minecraft:soul_soil']
    for (let i = 0; i < 500; i++) s(ri(-27, 27) + ' 64 ' + ri(-27, 27), soils[i % soils.length])
    f('-2 64 -28 2 64 28', 'minecraft:gravel')
    f('-28 64 -2 28 64 2', 'minecraft:gravel')
    // 围栏
    ;['-28 65 -28 28 65 -28', '-28 65 28 28 65 28', '-28 65 -28 -28 65 28', '28 65 -28 28 65 28'].forEach(l => f(l, 'minecraft:dark_oak_fence'))
    ;['-2 65 -28 2 65 -28', '-2 65 28 2 65 28', '-28 65 -2 -28 65 2', '28 65 -2 28 65 2'].forEach(l => f(l, 'minecraft:air'))
    for (let i = -28; i <= 28; i += 7) {
      ;[[i, -28], [i, 28], [-28, i], [28, i]].forEach(c => s(c[0] + ' 66 ' + c[1], 'minecraft:soul_lantern'))
    }
    // 墓碑
    let walls = ['minecraft:cobblestone_wall', 'minecraft:mossy_cobblestone_wall', 'minecraft:stone_brick_wall', 'minecraft:mossy_stone_brick_wall', 'minecraft:deepslate_brick_wall']
    for (let x = -22; x <= 22; x += 4) {
      for (let z = -22; z <= 22; z += 5) {
        if (Math.abs(x) <= 4 || Math.abs(z) <= 4) continue
        if (x >= -7 && x <= 7 && z >= 10) continue
        s(x + ' 65 ' + z, walls[(x * 7 + z * 3 + 99) % walls.length])
        if (Math.random() < 0.25) s(x + ' 66 ' + z, 'minecraft:skeleton_skull[rotation=' + ri(0, 15) + ']')
        else if (Math.random() < 0.3) s(x + ' 66 ' + z, 'minecraft:black_candle[candles=2,lit=true]')
        s(x + ' 64 ' + (z - 1), 'minecraft:coarse_dirt')
      }
    }
    // 枯树
    ;[[-14, -14], [14, -14], [-14, 14], [20, 6], [-20, -6], [8, -22]].forEach(c => {
      let h = ri(4, 6)
      f(c[0] + ' 65 ' + c[1] + ' ' + c[0] + ' ' + (64 + h) + ' ' + c[1], 'minecraft:dark_oak_log')
      s((c[0] + 1) + ' ' + (63 + h) + ' ' + c[1], 'minecraft:dark_oak_fence')
      s((c[0] - 1) + ' ' + (62 + h) + ' ' + c[1], 'minecraft:dark_oak_fence')
      s(c[0] + ' ' + (63 + h) + ' ' + (c[1] + 1), 'minecraft:dark_oak_fence')
      s((c[0] + 1) + ' ' + (62 + h) + ' ' + c[1], 'minecraft:soul_lantern[hanging=true]')
    })
    // 陵墓
    f('-5 65 13 5 70 21', 'minecraft:deepslate_bricks')
    f('-4 65 14 4 69 20', 'minecraft:air')
    f('-6 71 12 6 71 22', 'minecraft:deepslate_brick_slab')
    f('-1 65 13 1 67 13', 'minecraft:air')
    f('-2 65 12 2 65 12', 'minecraft:deepslate_brick_stairs[facing=south]')
    s('0 68 12', 'minecraft:wither_skeleton_skull[rotation=0]')
    ;[[-3, 15], [3, 15], [-3, 19], [3, 19]].forEach(c => s(c[0] + ' 69 ' + c[1], 'minecraft:soul_lantern[hanging=true]'))
    s('0 65 19', 'minecraft:respawn_anchor')
    for (let i = 0; i < 25; i++) s(ri(-26, 26) + ' 65 ' + ri(-26, 26), 'minecraft:cobweb keep')
    s('0 65 -24', 'kubejs:hub_gate')
    run(server, inDim(GD, 'summon minecraft:text_display 0.5 67.2 -23.5 {billboard:"center",text:\'{"text":"✿ 回到主城 ✿","color":"light_purple"}\'}'))
    run(server, inDim(GD, 'summon minecraft:text_display 0.5 73 17.5 {billboard:"center",text:\'{"text":"☠ 墓园 ☠","color":"dark_purple","bold":true}\'}'))
  }

  // ================= 六层矿洞 =================
  let MD = 'sakura:mines'
  function tierOfX(x) { return Math.max(1, Math.min(SB.MINE_TIERS.length, Math.round(x / SB.MINE_SPACING) + 1)) }
  function tierCenter(t) { return (t - 1) * SB.MINE_SPACING }

  function buildMine(server, t) {
    let T = SB.MINE_TIERS[t - 1]
    let cx = tierCenter(t)
    let f = function (x1, y1, z1, x2, y2, z2, b) { run(server, inDim(MD, 'fill ' + (cx + x1) + ' ' + y1 + ' ' + z1 + ' ' + (cx + x2) + ' ' + y2 + ' ' + z2 + ' ' + b)) }
    let s = function (x, y, z, b) { run(server, inDim(MD, 'setblock ' + (cx + x) + ' ' + y + ' ' + z + ' ' + b)) }
    // 外壳（基岩）+ 地板 + 天花板 + 三层可挖的墙
    f(-33, 61, -33, 33, 61, 33, 'minecraft:bedrock')
    f(-33, 79, -33, 33, 79, 33, 'minecraft:bedrock')
    f(-33, 61, -33, -33, 79, 33, 'minecraft:bedrock')
    f(33, 61, -33, 33, 79, 33, 'minecraft:bedrock')
    f(-33, 61, -33, 33, 79, -33, 'minecraft:bedrock')
    f(-33, 61, 33, 33, 79, 33, 'minecraft:bedrock')
    f(-32, 62, -32, 32, 62, 32, T.floor)
    f(-32, 78, -32, 32, 78, 32, T.wall)
    f(-32, 63, -32, -30, 77, 32, T.wall)
    f(30, 63, -32, 32, 77, 32, T.wall)
    f(-32, 63, -32, 32, 77, -30, T.wall)
    f(-32, 63, 30, 32, 77, 32, T.wall)
    // 石柱
    let pillars = []
    for (let i = 0; i < 14; i++) {
      let px = ri(-25, 22), pz = ri(-25, 22)
      if (Math.abs(px) < 8 && Math.abs(pz) < 8) continue
      let w = ri(2, 4)
      f(px, 63, pz, px + w, 77, pz + w, T.wall)
      pillars.push([px, pz, w])
    }
    // 撒矿：墙面和石柱上
    let ores = T.palette.slice(1)
    for (let i = 0; i < 900; i++) {
      let ore = pickW(ores, 1)[0]
      let side = ri(0, 4)
      let y = ri(63, 77)
      if (side === 0) s(-30 - ri(0, 2), y, ri(-29, 29), ore)
      else if (side === 1) s(30 + ri(0, 2), y, ri(-29, 29), ore)
      else if (side === 2) s(ri(-29, 29), y, -30 - ri(0, 2), ore)
      else if (side === 3) s(ri(-29, 29), y, 30 + ri(0, 2), ore)
      else if (pillars.length) {
        let pl = pillars[ri(0, pillars.length - 1)]
        s(pl[0] + ri(0, pl[2]), y, pl[1] + ri(0, pl[2]), ore)
      }
    }
    // 照明
    for (let x = -24; x <= 24; x += 8) {
      for (let z = -24; z <= 24; z += 8) {
        if (T.light === 'minecraft:shroomlight') s(x, 78, z, 'minecraft:shroomlight')
        else s(x, 77, z, T.light + '[hanging=true] keep')
      }
    }
    // 中央落脚点
    f(-4, 62, -4, 4, 62, 4, 'minecraft:polished_andesite')
    s(0, 63, -5, 'kubejs:hub_gate')
    run(server, inDim(MD, 'summon minecraft:text_display ' + (cx + 0.5) + ' 65.2 -4.5 {billboard:"center",text:\'{"text":"✿ 回到主城 ✿","color":"light_purple"}\'}'))
    run(server, inDim(MD, 'summon minecraft:text_display ' + (cx + 0.5) + ' 68 0.5 {billboard:"center",text:\'{"text":"矿洞 ' + t + ' · ' + T.name + '","color":"gold","bold":true}\'}'))
  }

  // 矿洞里只能挖墙和柱子上的方块；挖掉后先变基岩，过几秒随机长回石头或矿石
  function minesBreak(event) {
    let p = event.player
    if (p && p.isCreative()) return false
    let b = event.block
    let id = String(b.id)
    let t = tierOfX(b.x)
    let T = SB.MINE_TIERS[t - 1]
    let ok = T.palette.some(e => e[0] === id)
    if (!ok) { if (p) p.tell(Text.of('这里不能挖，去挖墙上和石柱上的矿吧。').red()); return true }
    let server = event.server
    let x = b.x, y = b.y, z = b.z
    server.scheduleInTicks(1, () => run(server, inDim(MD, 'setblock ' + x + ' ' + y + ' ' + z + ' minecraft:bedrock')))
    server.scheduleInTicks(SB.MINE_REGEN_SECONDS * 20, () => {
      let nb = pickW(T.palette, 1)[0]
      run(server, inDim(MD, 'execute if block ' + x + ' ' + y + ' ' + z + ' minecraft:bedrock run setblock ' + x + ' ' + y + ' ' + z + ' ' + nb))
    })
    return false
  }

  // ================= 刷怪 =================
  function countTagged(level, tag, x, z, r) {
    let n = 0
    level.getEntitiesOfClass(LivingEntity, new AABB(x - r, -64, z - r, x + r, 320, z + r)).forEach(e => { if (e.tags.contains(tag) && e.isAlive()) n++ })
    return n
  }
  function isAir(level, x, y, z) { return String(level.getBlock(x, y, z).id) === 'minecraft:air' }
  function spawnMob(server, dim, type, x, y, z, lv, tag, name, extra) {
    let hp = Math.round(20 * (1 + 0.35 * (lv - 1)))
    let dmg = Math.round(3 * (1 + 0.2 * (lv - 1)) * 10) / 10
    let label = '[Lv' + lv + '] ' + (name || '')
    let nbt = '{Tags:["' + tag + '"],CustomNameVisible:1b,ForgeData:{sb_lv:' + lv + '},Health:' + hp + 'f,' +
      'Attributes:[{Name:"generic.max_health",Base:' + hp + 'd},{Name:"generic.attack_damage",Base:' + dmg + 'd}]' + (extra || '')
    if (name) nbt += ',CustomName:\'{"text":"' + label + '","color":"' + (lv >= 20 ? 'dark_red' : lv >= 10 ? 'red' : lv >= 5 ? 'yellow' : 'green') + '"}\''
    nbt += '}'
    run(server, inDim(dim, 'summon ' + type + ' ' + (x + 0.5) + ' ' + y + ' ' + (z + 0.5) + ' ' + nbt))
  }
  let STRAW_HAT = ',ArmorItems:[{},{},{},{id:"minecraft:leather_helmet",Count:1b,tag:{display:{color:14205559}}}],ArmorDropChances:[0f,0f,0f,0f]'
  let MOB_NAMES = { 'minecraft:zombie': '墓园僵尸', 'minecraft:husk': '干尸', 'graveyard:ghoul': '食尸鬼', 'graveyard:skeleton_creeper': '骷髅苦力怕',
    'graveyard:revenant': '亡魂骑士', 'graveyard:acolyte': '邪教侍僧', 'graveyard:wraith': '怨灵', 'graveyard:reaper': '死神',
    'minecraft:skeleton': '矿洞骷髅', 'minecraft:spider': '矿洞蜘蛛', 'minecraft:cave_spider': '剧毒蛛', 'minecraft:wither_skeleton': '凋零骷髅',
    'minecraft:blaze': '熔窟火灵', 'minecraft:magma_cube': '岩浆史莱姆', 'graveyard:nightmare': '梦魇', 'touhou_little_maid:fairy': '迷路的妖精' }

  function spawnFarm(server, p) {
    let level = p.level
    if (countTagged(level, 'sb_farm_mob', 0, 0, 40) >= SB.FARM_MOBS.maxMobs) return
    for (let k = 0; k < 2; k++) {
      for (let tries = 0; tries < 8; tries++) {
        let x = ri(-30, 30), z = ri(-30, 30)
        if (!isAir(level, x, -59, z) || !isAir(level, x, -58, z)) continue
        let m = pickW(SB.FARM_MOBS.mobs, 1)
        spawnMob(server, 'sakura:farm', m[0], x, -59, z, ri(m[3], m[4]), 'sb_farm_mob', m[2], m[0] === 'minecraft:zombie' ? STRAW_HAT : '')
        break
      }
    }
  }
  function spawnGraveyard(server, p) {
    let level = p.level
    if (countTagged(level, 'sb_grave_mob', 0, 0, 40) >= SB.GRAVEYARD.maxMobs) return
    for (let k = 0; k < 3; k++) {
      for (let tries = 0; tries < 8; tries++) {
        let x = ri(-25, 25), z = ri(-25, 25)
        if (Math.abs(x - p.x) < 6 && Math.abs(z - p.z) < 6) continue
        if (!isAir(level, x, 65, z) || !isAir(level, x, 66, z)) continue
        let m = pickW(SB.GRAVEYARD.mobs, 1)
        spawnMob(server, GD, m[0], x, 65, z, ri(m[2], m[3]), 'sb_grave_mob', MOB_NAMES[m[0]])
        run(server, inDim(GD, 'particle minecraft:soul ' + (x + 0.5) + ' 65.5 ' + (z + 0.5) + ' 0.3 0.5 0.3 0.02 15'))
        break
      }
    }
  }
  function spawnMines(server, p) {
    let level = p.level
    let t = tierOfX(p.x)
    let T = SB.MINE_TIERS[t - 1]
    let cx = tierCenter(t)
    if (countTagged(level, 'sb_mines_mob', cx, 0, 34) >= 8) return
    for (let k = 0; k < 2; k++) {
      for (let tries = 0; tries < 10; tries++) {
        let x = cx + ri(-28, 28), z = ri(-28, 28)
        if (Math.abs(x - p.x) < 8 && Math.abs(z - p.z) < 8) continue
        if (!isAir(level, x, 63, z) || !isAir(level, x, 64, z)) continue
        let m = pickW(T.mobs, 1)
        let extra = m[0] === 'minecraft:skeleton' ? ',HandItems:[{id:"minecraft:bow",Count:1b},{}],HandDropChances:[0f,0f]' :
          (m[0] === 'minecraft:wither_skeleton' ? ',HandItems:[{id:"minecraft:stone_sword",Count:1b},{}],HandDropChances:[0f,0f]' : '')
        spawnMob(server, MD, m[0], x, 63, z, ri(T.lv[0], T.lv[1]), 'sb_mines_mob', MOB_NAMES[m[0]], extra)
        break
      }
    }
  }

  let lastLich = 0
  ServerEvents.tick(event => {
    let server = event.server
    if (server.tickCount % 200 !== 0) return
    server.players.forEach(p => {
      let dim = String(p.level.dimension)
      if (dim === 'sakura:farm') spawnFarm(server, p)
      else if (dim === GD) spawnGraveyard(server, p)
      else if (dim === MD) spawnMines(server, p)
    })
    // 墓园：每隔一段时间降临腐化勇者（巫妖）
    let now = Date.now()
    if (now - lastLich > SB.GRAVEYARD.lichEveryMinutes * 60000) {
      let inGrave = []
      server.players.forEach(p => { if (String(p.level.dimension) === GD) inGrave.push(p) })
      if (inGrave.length) {
        lastLich = now
        run(server, inDim(GD, 'summon graveyard:lich 0.5 66 16.5 {Tags:["sb_boss","sb_lich"],PersistenceRequired:1b,ForgeData:{sb_lv:30}}'))
        inGrave.forEach(p => {
          run(server, 'title ' + p.username + ' title {"text":"☠ 腐化勇者降临 ☠","color":"dark_purple","bold":true}')
          run(server, 'title ' + p.username + ' subtitle {"text":"击败它可以获得灵力结晶和符卡碎片","color":"gray"}')
        })
      }
    }
  })

  // ================= 掉落：素材、贵金属、宝石、附魔书 =================
  function pickMetal(maxTier) {
    let list = Object.keys(SB.METALS).filter(k => SB.METALS[k].tier <= maxTier)
    if (!list.length) return null
    let weighted = list.map(k => [k, SB.METALS[k].tier === maxTier ? 1 : 2])
    return pickW(weighted, 1)[0]
  }
  function metalDrop(p, at, k) {
    at.popItem('kubejs:metal_' + k)
    let M = SB.METALS[k]
    p.tell(Text.of('✦✦ 稀有金属！').gold().bold().append(Text.of(' ' + M.name + '（' + M.sym + '，原子序数 ' + M.z + '）').aqua()))
    run(p.server, 'execute at ' + p.username + ' run playsound minecraft:block.amethyst_block.resonate player ' + p.username + ' ~ ~ ~ 1 1.2')
  }

  function onMobKilled(p, ent, lv) {
    let type = String(ent.type)
    let mf = 1 + p.persistentData.getDouble('sb_mf') / 100
    SB.MOB_MATERIALS.forEach(m => {
      if (m[3].indexOf(type) >= 0 && Math.random() < m[2] * mf) ent.block.popItem('kubejs:' + m[0])
    })
    let dim = String(ent.level.dimension)
    let key = dim === MD ? MD + '#' + tierOfX(ent.x) : dim
    let zone = SB.LOOT_ZONES[key]
    if (zone) {
      if (zone.books && Math.random() < zone.books * mf) global.SBX.giveLoot(p, 'book:' + randomEnchant() + ':' + (1 + Math.floor(Math.random() * Math.min(3, 1 + lv / 8))), 1)
      if (zone.gems && Math.random() < zone.gems * mf) {
        let gk = Object.keys(SB.GEMS)
        ent.block.popItem('kubejs:gem_' + gk[Math.floor(Math.random() * gk.length)] + '_1')
      }
      let metalTier = zone.metalTier || (zone.metals ? 3 : 0)
      if (metalTier >= 2 && Math.random() < SB.METAL_CHANCE_MOB * mf) {
        let k = zone.metals ? zone.metals[Math.floor(Math.random() * zone.metals.length)] : pickMetal(metalTier)
        if (k) metalDrop(p, ent.block, k)
      }
    }
    if (ent.tags.contains('sb_lich')) {
      L.giveItem(p, 'kubejs:spirit_crystal', ri(2, 4))
      L.giveItem(p, 'kubejs:spell_card_shard', ri(3, 6))
      L.giveItem(p, 'kubejs:sb_essence', 30)
      global.SBX.giveLoot(p, 'gear:' + ['hakurou', 'gravekeeper_chestplate', 'muramasa', 'silver_knife'][ri(0, 3)], 1, 2)
      run(p.server, inDim(GD, 'tellraw @a[distance=..100,x=0,y=65,z=0] {"text":"☠ 腐化勇者被 ' + p.username + ' 击败了！","color":"gold","bold":true}'))
    }
  }
  function randomEnchant() {
    let keys = Object.keys(SB.ENCHANTS)
    return keys[Math.floor(Math.random() * keys.length)]
  }

  let FARM_RARE = [['minoriko_sickle', 1], ['sakura_miko_chestplate', 3], ['sakura_miko_helmet', 3], ['sakura_miko_boots', 3], ['sakura_miko_leggings', 3]]
  function onBlockBroken(p, block, id, entry) {
    let dim = String(p.level.dimension)
    if (dim === MD) {
      let t = tierOfX(block.x)
      let isOre = id.indexOf('_ore') > 0 || id === 'minecraft:ancient_debris' || id === 'minecraft:amethyst_block' || id === 'minecraft:budding_amethyst'
      let fort = 1 + p.persistentData.getDouble('sb_mfort') / 200
      if (t >= 2 && Math.random() < (isOre ? SB.METAL_CHANCE_ORE : SB.METAL_CHANCE_STONE) * fort) {
        let k = pickMetal(t)
        if (k) metalDrop(p, block, k)
      }
      if (t >= 5 && isOre && Math.random() < 0.003 * fort) {
        block.popItem('kubejs:spirit_crystal')
        p.tell(Text.of('✦ 挖到了灵力结晶！').lightPurple())
      }
    }
    if (dim === 'sakura:farm' && entry && entry[0] === 'farming') {
      let ff = 1 + p.persistentData.getDouble('sb_ffort') / 200
      if (Math.random() < SB.FARM_RARE_DROP * ff) {
        let e = pickW(FARM_RARE, 1)
        global.SBX.giveLoot(p, 'gear:' + e[0], 1, 1)
        p.tell(Text.of('✦✦ 收菜时发现了宝物！').gold().bold())
      }
    }
  }

  global.SBZ = {
    buildGraveyard: buildGraveyard, buildMine: buildMine, minesBreak: minesBreak, tierOfX: tierOfX,
    onMobKilled: onMobKilled, onBlockBroken: onBlockBroken
  }
})()
