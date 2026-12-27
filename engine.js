// ==========================================
// LUMINE ADVENTURE - CORE ENGINE (SELF-CONTAINED ASSETS)
// Simpan sebagai: engine.js (sejajar data.js)
// ==========================================

const LumineEngine = (() => {
  const STAGES = [
    { name: "Mondstadt", sky: "#4da6ff", ground: "#3b873e", length: 2400 },
    { name: "Liyue", sky: "#d99b43", ground: "#7a5c38", length: 2800 },
    { name: "Inazuma", sky: "#5a3d8a", ground: "#382854", length: 3200 },
    { name: "Sumeru", sky: "#2d8a68", ground: "#1f5e46", length: 3600 }
  ];

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTime = 0;

  let mode = "idle";
  let stageIdx = 0;
  let activeBossId = "raiden";
  let onHudUpdate = null;
  let onGameEnd = null;

  const input = { left: false, right: false, jump: false, gas: false, brake: false };

  let player = null;
  let enemies = [];
  let coins = [];
  let particles = [];
  let projectiles = [];
  let boss = null;
  let andrius = null;
  let cameraX = 0;
  let skillCooldownUntil = 0;
  let skillVisualTimer = 0;
  let activeSkillEffect = null;
  let shieldUntil = 0;
  let buffUntil = 0;
  let runDistance = 0;
  let runPoints = 0;

  function init(canvasEl, callbacks = {}) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    onHudUpdate = callbacks.onHudUpdate || null;
    onGameEnd = callbacks.onGameEnd || null;
    forceResize();
    window.addEventListener("resize", forceResize);
    bindKeyboard();
  }

  function forceResize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(540, Math.floor(rect.width || window.innerWidth));
    const h = Math.max(280, Math.floor(rect.height || window.innerHeight));
    canvas.width = w;
    canvas.height = h;
  }

  function bindKeyboard() {
    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") input.left = true;
      if (e.key === "ArrowRight" || e.key === "d") input.right = true;
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w") { input.jump = true; input.gas = true; }
      if (e.key === "ArrowDown" || e.key === "s") input.brake = true;
    });
    window.addEventListener("keyup", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") input.left = false;
      if (e.key === "ArrowRight" || e.key === "d") input.right = false;
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w") { input.jump = false; input.gas = false; }
      if (e.key === "ArrowDown" || e.key === "s") input.brake = false;
    });
  }

  function setControl(name, pressed) {
    if (name in input) input[name] = Boolean(pressed);
  }

  function resetCommon() {
    forceResize();
    enemies = [];
    coins = [];
    particles = [];
    projectiles = [];
    cameraX = 0;
    skillCooldownUntil = 0;
    skillVisualTimer = 0;
    activeSkillEffect = null;
    shieldUntil = 0;
    buffUntil = 0;
    runDistance = 0;
    runPoints = 0;
  }

  function startAdventure(selectedStage = 0) {
    resetCommon();
    mode = "adventure";
    stageIdx = Math.max(0, Math.min(STAGES.length - 1, selectedStage));
    const st = STAGES[stageIdx];

    player = {
      x: 80, y: canvas.height - 120, w: 38, h: 48,
      vx: 0, vy: 0, hp: 100, maxHp: 100, grounded: false, facing: 1
    };

    for (let x = 360; x < st.length - 200; x += 340) {
      enemies.push({ x, y: canvas.height - 88, w: 36, h: 38, hp: 45 + stageIdx * 15, dir: -1, alive: true });
      coins.push({ x: x - 90, y: canvas.height - 140, taken: false });
      coins.push({ x: x + 90, y: canvas.height - 175, taken: false });
    }
    startLoop();
  }

  function startBoss(bossId = "raiden") {
    resetCommon();
    mode = "boss";
    activeBossId = bossId === "jackowie" && !isJackOwieAvailable() ? "raiden" : bossId;

    const cfg = BOSSES[activeBossId] || BOSSES.raiden;
    player = {
      x: 95, y: canvas.height - 120, w: 38, h: 48,
      vx: 0, vy: 0, hp: 120, maxHp: 120, grounded: false, facing: 1
    };

    boss = {
      ...cfg,
      x: canvas.width - 150, y: canvas.height - 156, w: 74, h: 106,
      hp: cfg.maxHp, nextAttackAt: performance.now() + cfg.attackInterval
    };
    startLoop();
  }

  function startAndriusClimb() {
    resetCommon();
    mode = "andrius";
    andrius = {
      x: 120, y: 110, vy: 0, angle: 0, angVel: 0,
      stamina: 100, maxStamina: 100, alive: true
    };
    startLoop();
  }

  function startLoop() {
    stopLoop();
    lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      update(dt, now);
      render(now);
      if (mode !== "idle") rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    mode = "idle";
  }

  function triggerSkill() {
    if (mode !== "adventure" && mode !== "boss") return false;
    const now = performance.now();
    if (now < skillCooldownUntil) return false;

    const sk = getEquippedSkillData();
    skillCooldownUntil = now + sk.cd;
    skillVisualTimer = 0.75;
    activeSkillEffect = sk;

    if (["meteor_shield", "shield_slash", "counter_shield"].includes(sk.effect)) shieldUntil = now + 4000;
    if (["buff_wave", "heal_buff", "speed_slash"].includes(sk.effect)) buffUntil = now + 4500;
    if (sk.effect === "heal_burst") player.hp = Math.min(player.maxHp, player.hp + 35);
    if (sk.effect === "heal_buff") player.hp = Math.min(player.maxHp, player.hp + 15);

    const dmgBoost = now < buffUntil ? 1.35 : 1;
    const finalDmg = Math.round(sk.dmg * dmgBoost);

    if (mode === "adventure") {
      enemies.forEach((en) => {
        if (en.alive && Math.abs(en.x - player.x) < 340) {
          en.hp -= finalDmg;
          if (en.hp <= 0) { en.alive = false; runPoints += 25; addPoints(25); }
        }
      });
    } else if (mode === "boss" && boss) {
      boss.hp = Math.max(0, boss.hp - finalDmg);
      spawnBurst(boss.x + boss.w / 2, boss.y + boss.h / 2, sk.color, 20);
    }

    spawnBurst(player.x + player.w / 2, player.y + player.h / 2, sk.color, 16);
    return true;
  }

  function terrainHeight(worldX) {
    const base = canvas.height - 92;
    return base - Math.sin(worldX * 0.0065) * 52 - Math.cos(worldX * 0.013) * 22;
  }

  function update(dt, now) {
    const groundY = canvas.height - 50;

    if (mode === "adventure") {
      const st = STAGES[stageIdx];
      const speed = now < buffUntil ? 295 : 225;
      player.vx = 0;
      if (input.left) { player.vx = -speed; player.facing = -1; }
      if (input.right) { player.vx = speed; player.facing = 1; }
      if (input.jump && player.grounded) {
        player.vy = activeSkillEffect?.effect === "vortex" && skillVisualTimer > 0 ? -620 : -510;
        player.grounded = false;
      }
      player.vy += 1250 * dt;
      player.x = Math.max(0, Math.min(st.length - player.w, player.x + player.vx * dt));
      player.y += player.vy * dt;
      if (player.y + player.h >= groundY) { player.y = groundY - player.h; player.vy = 0; player.grounded = true; }
      cameraX = Math.max(0, Math.min(st.length - canvas.width, player.x - canvas.width * 0.35));

      coins.forEach((c) => {
        if (!c.taken && Math.hypot(player.x + 19 - c.x, player.y + 24 - c.y) < 36) {
          c.taken = true; runPoints += 15; addPoints(15);
        }
      });

      enemies.forEach((en) => {
        if (!en.alive) return;
        en.x += en.dir * 75 * dt;
        if (Math.abs(en.x - player.x) < 34 && Math.abs(player.y - en.y) < 38) {
          if (now > shieldUntil) player.hp -= 28 * dt;
          en.dir *= -1;
        }
      });

      if (player.hp <= 0) return finish("lose", `Kalah di ${st.name}. +${runPoints} pt`);
      if (player.x >= st.length - 120) { addPoints(120); return finish("win", `Stage ${st.name} selesai! +120 pt`); }
    }

    if (mode === "boss" && boss) {
      const speed = now < buffUntil ? 285 : 220;
      player.vx = 0;
      if (input.left) { player.vx = -speed; player.facing = -1; }
      if (input.right) { player.vx = speed; player.facing = 1; }
      if (input.jump && player.grounded) { player.vy = -515; player.grounded = false; }
      player.vy += 1250 * dt;
      player.x = Math.max(20, Math.min(canvas.width - 170, player.x + player.vx * dt));
      player.y += player.vy * dt;
      if (player.y + player.h >= groundY) { player.y = groundY - player.h; player.vy = 0; player.grounded = true; }

      if (now >= boss.nextAttackAt) {
        boss.nextAttackAt = now + boss.attackInterval;
        projectiles.push({
          x: boss.x,
          y: boss.y + 42 - (Math.random() > 0.5 ? 30 : 0),
          vx: boss.id === "jackowie" ? -370 : -300,
          r: 12,
          dmg: boss.id === "jackowie" ? 28 : 18,
          color: boss.accent
        });
      }

      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.x += p.vx * dt;
        const hit = p.x > player.x && p.x < player.x + player.w && p.y > player.y && p.y < player.y + player.h;
        if (hit) { if (now > shieldUntil) player.hp -= p.dmg; projectiles.splice(i, 1); continue; }
        if (p.x < -30) projectiles.splice(i, 1);
      }

      if (boss.hp <= 0) {
        const res = recordBossResult(true);
        addPoints(boss.reward);
        const extra = res.justUnlockedJackOwie ? " JACK-OWIE TERBUKA!" : ` Streak ${res.winStreak}/5`;
        return finish("win", `${boss.name} kalah! +${boss.reward} pt.${extra}`);
      }
      if (player.hp <= 0) {
        recordBossResult(false);
        return finish("lose", `Kalah vs ${boss.name}. Streak reset ke 0.`);
      }
    }

    if (mode === "andrius" && andrius) {
      const accel = input.gas ? 420 : input.brake ? -260 : -40;
      andrius.x += Math.max(90, 135 + accel * 0.25) * dt;
      if (input.gas) { andrius.stamina = Math.max(0, andrius.stamina - 12 * dt); andrius.angVel -= 3.2 * dt; }
      else { andrius.stamina = Math.min(andrius.maxStamina, andrius.stamina + 6 * dt); }
      if (input.brake) andrius.angVel += 3.5 * dt;

      andrius.vy += 680 * dt;
      andrius.y += andrius.vy * dt;
      andrius.angle += andrius.angVel * dt;
      andrius.angVel *= 0.96;

      const h = terrainHeight(andrius.x);
      if (andrius.y + 28 >= h) {
        andrius.y = h - 28;
        andrius.vy = input.gas ? -95 : 0;
        andrius.angle *= 0.72;
        andrius.angVel *= 0.5;
      }

      const dist = Math.floor(andrius.x / 25);
      if (dist > runDistance) { addPoints((dist - runDistance) * 2); runDistance = dist; }

      if (Math.abs(andrius.angle) > 1.55 || andrius.stamina <= 0) {
        return finish("lose", `Andrius berhenti di ${runDistance}m.`);
      }
    }

    if (skillVisualTimer > 0) skillVisualTimer = Math.max(0, skillVisualTimer - dt);
    updateParticles(dt);

    if (onHudUpdate) {
      onHudUpdate({
        mode,
        hp: player ? Math.max(0, Math.ceil(player.hp)) : 100,
        bossHp: boss ? Math.max(0, Math.ceil(boss.hp)) : 0,
        bossMaxHp: boss ? boss.maxHp : 1,
        stamina: andrius ? Math.ceil(andrius.stamina) : 100,
        distance: runDistance,
        cdLeft: Math.max(0, Math.ceil((skillCooldownUntil - now) / 1000))
      });
    }
  }

  function finish(result, message) {
    const currentMode = mode;
    stopLoop();
    if (onGameEnd) onGameEnd({ result, mode: currentMode, message });
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 60 + Math.random() * 140;
      particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.45 + Math.random() * 0.3, color });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  // Aset Chibi Lumine (bawaan kode)
  function drawLumine(x, y, w, h, now) {
    ctx.fillStyle = "#f7efe0";
    ctx.fillRect(x + w * 0.25, y + h * 0.38, w * 0.5, h * 0.48);
    ctx.fillStyle = "#56c7e8";
    ctx.fillRect(x + w * 0.32, y + h * 0.44, w * 0.36, h * 0.14);
    ctx.fillStyle = "#ffd54f";
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.24, w * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e0a82e";
    ctx.fillRect(x + w * 0.08, y + h * 0.2, w * 0.14, h * 0.42);
    ctx.fillRect(x + w * 0.78, y + h * 0.2, w * 0.14, h * 0.42);
    ctx.fillStyle = "#fff3b0";
    ctx.fillRect(x + w * 0.43, y + h * 0.04, w * 0.14, h * 0.12);

    if (now < shieldUntil) {
      ctx.strokeStyle = "#ffd54f";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, Math.max(w, h) * 0.68, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Aset Boss (termasuk siluet Jack-Owie)
  function drawBoss(b, now) {
    const silhouette = b.id === "jackowie" && !isJackOwieAvailable();
    const bob = Math.sin(now * 0.006) * 4;
    ctx.save();
    ctx.translate(b.x, b.y + bob);

    if (silhouette) {
      ctx.fillStyle = "#050505";
      ctx.beginPath();
      ctx.ellipse(b.w * 0.5, b.h * 0.66, b.w * 0.44, b.h * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(b.w * 0.5, b.h * 0.26, b.w * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(212,175,55,0.45)";
      ctx.strokeRect(0, 0, b.w, b.h);
    } else if (b.id === "jackowie") {
      // Kebaya gelap + aksen emas Solo
      ctx.fillStyle = "#2b1914";
      ctx.fillRect(b.w * 0.18, b.h * 0.38, b.w * 0.64, b.h * 0.58);
      ctx.fillStyle = "#d4af37";
      ctx.fillRect(b.w * 0.18, b.h * 0.68, b.w * 0.64, 8);
      ctx.fillStyle = "#f2d6ae";
      ctx.beginPath();
      ctx.arc(b.w * 0.5, b.h * 0.24, b.w * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1c1310";
      ctx.fillRect(b.w * 0.28, b.h * 0.06, b.w * 0.44, b.h * 0.14);
    } else {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.w * 0.15, b.h * 0.34, b.w * 0.7, b.h * 0.66);
      ctx.fillStyle = b.accent;
      ctx.beginPath();
      ctx.arc(b.w * 0.5, b.h * 0.22, b.w * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function render(now) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (mode === "adventure") {
      const st = STAGES[stageIdx];
      ctx.fillStyle = st.sky;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = st.ground;
      ctx.fillRect(0, h - 50, w, 50);

      ctx.save();
      ctx.translate(-cameraX, 0);
      coins.forEach((c) => {
        if (c.taken) return;
        ctx.fillStyle = "#ffd54f";
        ctx.beginPath(); ctx.arc(c.x, c.y, 10, 0, Math.PI * 2); ctx.fill();
      });
      enemies.forEach((en) => {
        if (!en.alive) return;
        ctx.fillStyle = "#b83b3b";
        ctx.fillRect(en.x, en.y, en.w, en.h);
        ctx.fillStyle = "#fff";
        ctx.fillRect(en.x + 8, en.y + 10, 6, 6);
        ctx.fillRect(en.x + 22, en.y + 10, 6, 6);
      });
      drawLumine(player.x, player.y, player.w, player.h, now);
      ctx.restore();
    }

    if (mode === "boss" && boss) {
      ctx.fillStyle = boss.id === "jackowie" ? "#1d120f" : "#1a2238";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#343e59";
      ctx.fillRect(0, h - 50, w, 50);

      drawBoss(boss, now);
      projectiles.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      drawLumine(player.x, player.y, player.w, player.h, now);
    }

    if (mode === "andrius" && andrius) {
      ctx.fillStyle = "#5d9fd1";
      ctx.fillRect(0, 0, w, h);

      const camX = andrius.x - 150;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let sx = 0; sx <= w; sx += 12) ctx.lineTo(sx, terrainHeight(camX + sx));
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = "#457856";
      ctx.fill();

      ctx.save();
      ctx.translate(andrius.x - camX, andrius.y);
      ctx.rotate(andrius.angle);
      // Serigala Andrius
      ctx.fillStyle = "#e6f4ff";
      ctx.fillRect(-44, -16, 88, 32);
      ctx.fillStyle = "#7cc6fe";
      ctx.fillRect(28, -26, 26, 24);
      ctx.fillRect(-58, -10, 18, 12);
      drawLumine(-16, -54, 32, 40, now);
      ctx.restore();
    }

    if (skillVisualTimer > 0 && activeSkillEffect) {
      ctx.fillStyle = activeSkillEffect.color;
      ctx.globalAlpha = Math.min(0.32, skillVisualTimer * 0.42);
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, 6, 6);
    });
  }

  return { init, forceResize, setControl, startAdventure, startBoss, startAndriusClimb, triggerSkill, stopLoop };
})();
