(function () {
  var canvas = document.getElementById("bg3d");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var W = 0, H = 0, dpr = 1;
  var CX = 0, CY = 0;
  var mX = 0, mY = 0;

  // ================= shared burst FX =================
  var fx = { active: false, power: 0, start: -1, dur: 1100, fly: false, zoomMax: 1.5, sparks: [], streaks: [] };

  function easeOut(u) { return 1 - Math.pow(1 - u, 3); }

  function spawnFx() {
    var n = Math.floor((fx.fly ? 90 : 60) * fx.power);
    fx.sparks = [];
    fx.streaks = [];
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = 160 + Math.random() * 520;
      var roll = Math.random();
      fx.sparks.push({
        x: CX + (Math.random() - 0.5) * 40,
        y: CY + (Math.random() - 0.5) * 40,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        life: 0.5 + Math.random() * 0.8,
        age: 0,
        size: 1 + Math.random() * 1.8,
        col: roll < 0.35 ? "251, 191, 36" : roll < 0.7 ? "125, 211, 252" : "59, 130, 246",
        glow: roll > 0.8,
      });
    }
    var m = fx.fly ? 34 : 26;
    for (var s = 0; s < m; s++) {
      fx.streaks.push({
        ang: Math.random() * Math.PI * 2,
        len: Math.max(W, H) * (0.15 + Math.random() * 0.3),
      });
    }
  }

  function burst(power) {
    fx.active = true;
    fx.fly = false;
    fx.zoomMax = 3.0;
    fx.dur = 700;
    fx.power = Math.max(0.3, Math.min(1, power == null ? 0.7 : power));
    fx.start = performance.now();
    spawnFx();
    startHolo(true);
  }

  function fly(href, form) {
    fx.active = true;
    fx.fly = true;
    fx.zoomMax = 3.6;
    fx.dur = 400;
    fx.power = 1;
    fx.start = performance.now();
    spawnFx();
    startHolo(false);

    var fadeEl = document.getElementById("fx-fade");
    var delay = holo.dur + 60;
    if (fadeEl) {
      window.setTimeout(function () { fadeEl.style.opacity = "1"; }, holo.dur - 60);
    }
    if (form) {
      window.setTimeout(function () { form.submit(); }, delay);
    } else if (href) {
      window.setTimeout(function () { window.location.href = href; }, delay);
    }
  }
  window.ZSfx = { burst: burst, fly: fly };

  function fxState(now) {
    if (!fx.active) return null;
    var u = (now - fx.start) / fx.dur;
    if (fx.fly) {
      return Math.min(u, 1);
    }
    if (u >= 1) {
      fx.active = false;
      fx.sparks = [];
      fx.streaks = [];
      return null;
    }
    return u;
  }

  function updateFx(dt) {
    for (var i = fx.sparks.length - 1; i >= 0; i--) {
      var s = fx.sparks[i];
      s.age += dt;
      if (s.age >= s.life) { fx.sparks.splice(i, 1); continue; }
      s.vx *= 1 - 0.7 * dt;
      s.vy *= 1 - 0.7 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
  }

  function drawFx(u, power) {
    var a = 1 - u;
    var maxR = Math.max(W, H);

    var flash = ctx.createRadialGradient(CX, CY, 0, CX, CY, maxR * 0.7);
    flash.addColorStop(0, "rgba(251,191,36," + (0.38 * power * a).toFixed(3) + ")");
    flash.addColorStop(0.5, "rgba(59,130,246," + (0.14 * power * a).toFixed(3) + ")");
    flash.addColorStop(1, "rgba(59,130,246,0)");
    ctx.fillStyle = flash;
    ctx.fillRect(0, 0, W, H);

    ctx.lineWidth = 1.2;
    for (var i = 0; i < fx.streaks.length; i++) {
      var st = fx.streaks[i];
      ctx.strokeStyle = "rgba(147,197,253," + (0.3 * power * a).toFixed(3) + ")";
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(
        CX + Math.cos(st.ang) * st.len * easeOut(1 - a),
        CY + Math.sin(st.ang) * st.len * easeOut(1 - a)
      );
      ctx.stroke();
    }

    var rad = maxR * 0.98 * easeOut(u);
    ctx.lineWidth = 5 * (1 - u) + 1;
    ctx.strokeStyle = "rgba(251,191,36," + (0.5 * power * a).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(CX, CY, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(125,211,252," + (0.4 * power * a).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(CX, CY, rad * 0.92, 0, Math.PI * 2);
    ctx.stroke();

    for (var k = 0; k < fx.sparks.length; k++) {
      var sp = fx.sparks[k];
      var sa = 1 - sp.age / sp.life;
      if (sp.glow) {
        var g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, sp.size * 6);
        g.addColorStop(0, "rgba(" + sp.col + "," + (0.7 * sa).toFixed(3) + ")");
        g.addColorStop(1, "rgba(" + sp.col + ",0)");
        ctx.fillStyle = g;
        ctx.fillRect(sp.x - sp.size * 6, sp.y - sp.size * 6, sp.size * 12, sp.size * 12);
      }
      ctx.strokeStyle = "rgba(" + sp.col + "," + sa.toFixed(3) + ")";
      ctx.lineWidth = sp.size;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(sp.x - sp.vx * 0.03, sp.y - sp.vy * 0.03);
      ctx.stroke();
    }
  }

  // ================= holo: Iron Man new-element reveal =================
  var holo = { active: false, start: 0, dur: 450, fadeOut: true, orbits: [], prev: [] };

  function startHolo(fadeOut) {
    holo.active = true;
    holo.fadeOut = fadeOut !== false;
    holo.start = performance.now();
    holo.prev = [];
    holo.orbits = [
      { rx: 1.0, ry: 0.5, sp: 2.6, ph: 0, e: 3, rot: 0.0 },
      { rx: 0.75, ry: 0.75, sp: -2.0, ph: 2.1, e: 2, rot: 0.9 },
      { rx: 1.3, ry: 0.62, sp: 1.5, ph: 4.2, e: 4, rot: 1.9 },
    ];
    for (var o = 0; o < holo.orbits.length; o++) {
      holo.prev[o] = [];
      for (var e = 0; e < holo.orbits[o].e; e++) holo.prev[o].push(null);
    }
  }

  function drawHolo(now) {
    if (!holo.active) return;
    var u = Math.min(1, (now - holo.start) / holo.dur);
    if (u >= 1) { holo.active = false; return; }

    var cx = CX, cy = CY;
    var maxR = Math.max(W, H) * 0.7;
    var fade = holo.fadeOut ? Math.pow(1 - u, 0.7) : (1 - u * 0.45);
    var scale = 0.4 + Math.pow(u, 1.4) * 8.4;
    var R = Math.min(W, H) * 0.14 * scale;

    // expanding energy rings out to full screen
    var ringN = Math.floor(u * 7);
    for (var i = 0; i < ringN; i++) {
      var age = u * 7 - i;
      if (age > 1) continue;
      var rad = Math.pow(age, 0.9) * maxR;
      var al = (1 - age) * 0.4 * fade;
      ctx.strokeStyle = "rgba(59,130,246," + al.toFixed(3) + ")";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    // core glow
    var glowR = Math.max(40, R * 0.6);
    var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
    glow.addColorStop(0, "rgba(96,165,250," + (0.5 * fade).toFixed(3) + ")");
    glow.addColorStop(0.7, "rgba(59,130,246," + (0.14 * fade).toFixed(3) + ")");
    glow.addColorStop(1, "rgba(59,130,246,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - glowR, cy - glowR, glowR * 2, glowR * 2);

    // reactor tick ring
    var ticks = 56;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(u * 1.4);
    ctx.strokeStyle = "rgba(147,197,253," + (0.55 * fade).toFixed(3) + ")";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (var t = 0; t < ticks; t++) {
      var a = (t / ticks) * Math.PI * 2;
      var r1 = R * 1.0, r2 = R * 1.12;
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(96,165,250," + (0.4 * fade).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // nucleus cluster
    for (var n = 0; n < 10; n++) {
      var na = n * 2.4;
      var nr = R * 0.16 * (0.5 + 0.5 * Math.sin(now * 0.01 + n * 2));
      ctx.fillStyle = "rgba(147,197,253," + (0.6 * fade).toFixed(3) + ")";
      ctx.fillRect(cx + Math.cos(na) * nr - 1.2, cy + Math.sin(na) * nr - 1.2, 2.4, 2.4);
    }

    // electron orbits with glowing trails
    var tSec = (now - holo.start) / 1000;
    for (var o = 0; o < holo.orbits.length; o++) {
      var orb = holo.orbits[o];
      var cosR = Math.cos(orb.rot), sinR = Math.sin(orb.rot);
      var rx = R * orb.rx, ry = R * orb.ry;

      ctx.strokeStyle = "rgba(96,165,250," + (0.35 * fade).toFixed(3) + ")";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (var s = 0; s <= 48; s++) {
        var sa = (s / 48) * Math.PI * 2;
        var px = Math.cos(sa) * rx, py = Math.sin(sa) * ry;
        var sx = cx + px * cosR - py * sinR;
        var sy = cy + px * sinR + py * cosR;
        if (s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      for (var e = 0; e < orb.e; e++) {
        var ea = tSec * orb.sp + orb.ph + (e / orb.e) * Math.PI * 2;
        var exs = cx + (Math.cos(ea) * rx) * cosR - (Math.sin(ea) * ry) * sinR;
        var eys = cy + (Math.cos(ea) * rx) * sinR + (Math.sin(ea) * ry) * cosR;

        var pr = holo.prev[o][e];
        if (pr) {
          ctx.strokeStyle = "rgba(147,197,253," + (0.5 * fade).toFixed(3) + ")";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(pr.x, pr.y);
          ctx.lineTo(exs, eys);
          ctx.stroke();
        }
        var eg = ctx.createRadialGradient(exs, eys, 0, exs, eys, 6);
        eg.addColorStop(0, "rgba(226,242,255," + (0.9 * fade).toFixed(3) + ")");
        eg.addColorStop(1, "rgba(96,165,250,0)");
        ctx.fillStyle = eg;
        ctx.fillRect(exs - 6, eys - 6, 12, 12);
        holo.prev[o][e] = { x: exs, y: eys };
      }
    }
  }

  // ================= utils =================
  function randChar(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function randUnit() {
    var u = Math.random() * 2 - 1;
    var phi = Math.random() * Math.PI * 2;
    var r = Math.sqrt(1 - u * u);
    return { x: r * Math.cos(phi), y: r * Math.sin(phi), z: u };
  }

  // ================= scenes =================
  var scenes = {};

  scenes.globeConnect = {
    R: 0, angle: 0, pts: [], arcs: [], stars: [],
    scars: [], debris: [], damage: 0,
    build: function () {
      var self = this;
      self.R = Math.min(W, H) * 0.34;
      var N = 420;
      self.pts = [];
      for (var i = 0; i < N; i++) {
        var p = randUnit();
        self.pts.push({ x: p.x, y: p.y, z: p.z, gold: Math.random() < 0.06, sz: 0.6 + Math.random() * 0.7 });
      }
      var D = window.WORLD_DOTS || [];
      self.map = [];
      for (var mi = 0; mi < D.length; mi++) {
        var lon = D[mi][0], lat = D[mi][1];
        var phi = (lon * Math.PI) / 180;
        var th = ((90 - lat) * Math.PI) / 180;
        var st = Math.sin(th);
        self.map.push({
          x: st * Math.cos(phi),
          y: Math.cos(th),
          z: st * Math.sin(phi),
        });
      }
      self.arcs = [];
      var A = 24;
      for (var a = 0; a < A; a++) {
        var i1 = Math.floor(Math.random() * N);
        var i2 = Math.floor(Math.random() * N);
        self.arcs.push({
          a: self.pts[i1], b: self.pts[i2],
          cycle: 7 + Math.random() * 5,
          off: Math.random(),
          trail: [],
        });
      }
      self.stars = [];
      for (var s = 0; s < 60; s++) {
        self.stars.push({ x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() * 1.3, tw: 0.5 + Math.random() * 2, ph: Math.random() * Math.PI * 2 });
      }
    },
    draw: function (t, dt) {
      var self = this;
      self.angle += 0.004 * dt * 60;
      var tilt = 0.42 + mY * 0.25;
      var ang = self.angle + mX * 0.35;
      var z = (typeof window.ZSglobeZoom === "number") ? window.ZSglobeZoom : 1;
      var R = self.R * z, cx = CX, cy = CY;

      for (var i = 0; i < self.stars.length; i++) {
        var st = self.stars[i];
        var a = 0.12 + 0.4 * (0.5 + 0.5 * Math.sin(t * st.tw + st.ph));
        ctx.fillStyle = "rgba(125,211,252," + a.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      var halo = ctx.createRadialGradient(cx, cy, R * 0.25, cx, cy, R * 1.75);
      halo.addColorStop(0, "rgba(59,130,246,0.14)");
      halo.addColorStop(1, "rgba(59,130,246,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(cx - R * 1.75, cy - R * 1.75, R * 3.5, R * 3.5);
      ctx.strokeStyle = "rgba(125,211,252,0.22)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.99, 0, Math.PI * 2);
      ctx.stroke();

      // atmosphere rim glow
      var rim = ctx.createRadialGradient(cx, cy, R * 0.86, cx, cy, R * 1.14);
      rim.addColorStop(0, "rgba(59,130,246,0)");
      rim.addColorStop(0.55, "rgba(96,165,250,0.16)");
      rim.addColorStop(1, "rgba(59,130,246,0)");
      ctx.fillStyle = rim;
      ctx.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);

      // latitude / longitude graticule
      function graticule() {
        var segs = [];
        function line(pts) {
          for (var s = 0; s < pts.length - 1; s++) segs.push({ a: pr(pts[s]), b: pr(pts[s + 1]) });
        }
        for (var lon = -180; lon < 180; lon += 30) {
          var pta = [];
          for (var lat = -90; lat <= 90; lat += 10) {
            var la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180;
            pta.push({ x: Math.cos(la) * Math.cos(lo), y: Math.sin(la), z: Math.cos(la) * Math.sin(lo) });
          }
          line(pta);
        }
        for (var lat2 = -60; lat2 <= 60; lat2 += 30) {
          var ptb = [];
          for (var lon2 = -180; lon2 <= 180; lon2 += 10) {
            var la2 = (lat2 * Math.PI) / 180, lo2 = (lon2 * Math.PI) / 180;
            ptb.push({ x: Math.cos(la2) * Math.cos(lo2), y: Math.sin(la2), z: Math.cos(la2) * Math.sin(lo2) });
          }
          line(ptb);
        }
        ctx.lineWidth = 1;
        for (var s2 = 0; s2 < segs.length; s2++) {
          var sa = segs[s2].a, sb = segs[s2].b;
          var front = (sa.z + sb.z) >= 0;
          ctx.strokeStyle = "rgba(96,165,250," + (front ? 0.22 : 0.07).toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(sa.sx, sa.sy);
          ctx.lineTo(sb.sx, sb.sy);
          ctx.stroke();
        }
      }
      graticule();

      var cosT = Math.cos(tilt), sinT = Math.sin(tilt), cosY = Math.cos(ang), sinY = Math.sin(ang);
      function pr(p) {
        var y1 = p.y * cosT - p.z * sinT, z1 = p.y * sinT + p.z * cosT;
        var x2 = p.x * cosY - z1 * sinY, z2 = p.x * sinY + z1 * cosY;
        var fov = R * 3.2, sc = fov / (fov - z2);
        return { sx: cx + x2 * R * sc, sy: cy + y1 * R * sc, z: z2, sc: sc };
      }
      function sl(a, b, u) {
        var d = a.x * b.x + a.y * b.y + a.z * b.z;
        var th = Math.acos(Math.max(-1, Math.min(1, d)));
        if (th < 0.001) return a;
        var s = Math.sin(th);
        return {
          x: a.x * Math.sin((1 - u) * th) / s + b.x * Math.sin(u * th) / s,
          y: a.y * Math.sin((1 - u) * th) / s + b.y * Math.sin(u * th) / s,
          z: a.z * Math.sin((1 - u) * th) / s + b.z * Math.sin(u * th) / s,
        };
      }

      var P = [];
      for (var q = 0; q < self.pts.length; q++) P.push(pr(self.pts[q]));

      // connection process
      var connect = 0.32, travel = 0.5, rest = 0.18;
      for (var a = 0; a < self.arcs.length; a++) {
        var ar = self.arcs[a];
        if (a < self.damage * 1.5) continue;
        var ph = ((t / ar.cycle) + ar.off) % 1;
        var pa = pr(ar.a), pb = pr(ar.b);
        var mp = pr(sl(ar.a, ar.b, 0.5));
        if (mp.z < 0) continue;

        var arcFrac = (ph < connect) ? ph / connect : 1;
        var alArc = 0.55;
        if (ph >= connect + travel) {
          alArc = 0.55 * (1 - (ph - connect - travel) / rest);
          if (alArc < 0) alArc = 0;
        }

        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(34,211,238," + (alArc * 0.15).toFixed(3) + ")";
        ctx.beginPath();
        var drawn = false;
        for (var w = 0; w <= 22; w++) {
          var uu = (w / 22) * arcFrac;
          var pt = pr(sl(ar.a, ar.b, uu));
          if (!drawn) { ctx.moveTo(pt.sx, pt.sy); drawn = true; }
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "rgba(34,211,238," + alArc.toFixed(3) + ")";
        ctx.stroke();

        if (ph >= connect && ph < connect + travel) {
          var tp = (ph - connect) / travel;
          var pk = pr(sl(ar.a, ar.b, tp));
          ar.trail.push({ x: pk.sx, y: pk.sy });
          if (ar.trail.length > 12) ar.trail.shift();
        } else {
          ar.trail.length = 0;
        }
        for (var k = 0; k < ar.trail.length; k++) {
          var tr = ar.trail[k];
          var tal = (k / ar.trail.length) * 0.9;
          ctx.fillStyle = "rgba(251,191,36," + tal.toFixed(3) + ")";
          ctx.fillRect(tr.x - 1, tr.y - 1, 2, 2);
        }

        if (ph < connect + travel) {
          var pulse = 0.5 + 0.5 * Math.sin(t * 6);
          ctx.fillStyle = "rgba(251,191,36," + (0.35 + pulse * 0.3).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(pa.sx, pa.sy, 2.4 + pulse * 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(pb.sx, pb.sy, 2.4 + pulse * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      function dots(front) {
        for (var i = 0; i < P.length; i++) {
          var p = self.pts[i], prx = P[i];
          if (front !== (prx.z >= 0)) continue;
          var core = 1.6 * prx.sc * p.sz;
          if (core < 0.4) continue;
          var a = front ? 0.85 : 0.14;
          var col = p.gold ? "251, 191, 36" : "125, 211, 252";
          if (p.gold) {
            var g = ctx.createRadialGradient(prx.sx, prx.sy, 0, prx.sx, prx.sy, core * 6);
            g.addColorStop(0, "rgba(251,191,36,0.5)");
            g.addColorStop(1, "rgba(251,191,36,0)");
            ctx.fillStyle = g;
            ctx.fillRect(prx.sx - core * 6, prx.sy - core * 6, core * 12, core * 12);
          }
          ctx.fillStyle = "rgba(" + col + "," + a.toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(prx.sx, prx.sy, core, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      var MP = [];
      for (var m = 0; m < self.map.length; m++) MP.push(pr(self.map[m]));
      function mapDots(front) {
        for (var m = 0; m < MP.length; m++) {
          var p = MP[m];
          if (front !== (p.z >= 0)) continue;
          if (p.sc < 0.55) continue;
          var core = 1.35 * p.sc;
          ctx.fillStyle = "rgba(125,211,252," + (front ? 0.6 : 0.12).toFixed(3) + ")";
          ctx.fillRect(p.sx - core / 2, p.sy - core / 2, core, core);
        }
      }
      mapDots(false);
      dots(false);
      mapDots(true);
      dots(true);

      // scorch craters (persistent globe damage)
      for (var si = 0; si < self.scars.length; si++) {
        var scar = self.scars[si];
        scar.age += dt;
        var psc = pr(scar);
        if (psc.z < 0 || psc.sc < 0.5) continue;
        var srad = Math.max(3.5, 0.1 * self.R * psc.sc * (1 + 0.35 * Math.sin(scar.seed + scar.age)));
        var fresh = Math.max(0, 1 - scar.age / 1.2);
        var burn = ctx.createRadialGradient(psc.sx, psc.sy, 0, psc.sx, psc.sy, srad);
        burn.addColorStop(0, "rgba(8,10,18,0.92)");
        burn.addColorStop(0.55, "rgba(140,56,24," + (0.3 + fresh * 0.45).toFixed(3) + ")");
        burn.addColorStop(1, "rgba(249,115,22,0)");
        ctx.fillStyle = burn;
        ctx.beginPath();
        ctx.arc(psc.sx, psc.sy, srad, 0, Math.PI * 2);
        ctx.fill();
      }

      // escalating damage glow
      if (self.damage > 0) {
        var dtint = Math.min(1, self.damage * 0.12);
        var dg2 = ctx.createRadialGradient(cx, cy, R * 0.5, cx, cy, R * 1.2);
        dg2.addColorStop(0, "rgba(220,60,30," + (dtint * 0.16).toFixed(3) + ")");
        dg2.addColorStop(1, "rgba(220,60,30,0)");
        ctx.fillStyle = dg2;
        ctx.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
      }

      // orbiting satellite rings
      var ORB = [
        { r: R * 1.5, tilt: 0.5, sp: 0.45 },
        { r: R * 1.68, tilt: -0.38, sp: -0.7 },
      ];
      for (var ob = 0; ob < ORB.length; ob++) {
        var orb = ORB[ob];
        var oa = t * 0.12 + ob * 2.2;
        var cosT2 = Math.cos(orb.tilt);
        ctx.strokeStyle = "rgba(125,211,252,0.2)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var oi = 0; oi <= 64; oi++) {
          var ang = (oi / 64) * Math.PI * 2;
          var ox = Math.cos(ang) * orb.r;
          var oy = Math.sin(ang) * orb.r * cosT2;
          var rx = ox * Math.cos(oa) - oy * Math.sin(oa);
          var ry = ox * Math.sin(oa) + oy * Math.cos(oa);
          if (oi === 0) ctx.moveTo(cx + rx, cy + ry);
          else ctx.lineTo(cx + rx, cy + ry);
        }
        ctx.stroke();
        for (var sat = 0; sat < 2; sat++) {
          var sa = t * orb.sp + sat * Math.PI;
          var sox = Math.cos(sa) * orb.r;
          var soy = Math.sin(sa) * orb.r * cosT2;
          var srx = sox * Math.cos(oa) - soy * Math.sin(oa);
          var sry = sox * Math.sin(oa) + soy * Math.cos(oa);
          var ssx = cx + srx, ssy = cy + sry;
          var sg = ctx.createRadialGradient(ssx, ssy, 0, ssx, ssy, 7);
          sg.addColorStop(0, "rgba(251,191,36,0.9)");
          sg.addColorStop(1, "rgba(251,191,36,0)");
          ctx.fillStyle = sg;
          ctx.fillRect(ssx - 7, ssy - 7, 14, 14);
          ctx.fillStyle = "rgba(226,242,255,0.95)";
          ctx.beginPath();
          ctx.arc(ssx, ssy, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // blasted-off map debris flying outward
      for (var db = self.debris.length - 1; db >= 0; db--) {
        var de = self.debris[db];
        de.age += dt;
        if (de.age >= de.life) { self.debris.splice(db, 1); continue; }
        de.x += de.vx * de.sp * dt;
        de.y += de.vy * de.sp * dt;
        de.z += de.vz * de.sp * dt;
        var pd = pr(de);
        if (pd.sc < 0.3) continue;
        var da = Math.max(0, 1 - de.age / de.life);
        var dsz = de.sz * pd.sc;
        ctx.fillStyle = "rgba(249,115,22," + (da * 0.9).toFixed(3) + ")";
        ctx.fillRect(pd.sx - dsz / 2, pd.sy - dsz / 2, dsz, dsz);
      }
    }
  };

  scenes.codeRain = {
    cols: [],
    CHARS: "01<>{}[]();:/*+-=_#$%&|'`~^ZSABD".split(""),
    PAL: ["34, 211, 238", "124, 108, 255", "34, 211, 238", "124, 108, 255", "124, 108, 255"],
    build: function () {
      var self = this;
      var spacing = 26, n = Math.ceil(W / spacing);
      self.cols = [];
      for (var i = 0; i < n; i++) {
        var depth = Math.pow(Math.random(), 1.5), s = 1 - depth * 0.72;
        var col = {
          edgeX: i * spacing + spacing * 0.5 + (Math.random() - 0.5) * 10,
          depth: depth,
          speed: (130 + Math.random() * 320) * s,
          headY: Math.random() * (H + 160) - 80,
          len: 6 + Math.floor(Math.random() * 16),
          chars: [],
          color: self.PAL[Math.floor(Math.random() * self.PAL.length)],
          bright: Math.random() < 0.1,
          cellIdx: 0,
        };
        for (var j = 0; j < col.len; j++) col.chars.push(randChar(self.CHARS));
        self.cols.push(col);
      }
    },
    draw: function (t, dt) {
      var self = this;
      var vx = CX + mX * 60, vy = CY + mY * 26;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, Math.max(0, vy), W, H - Math.max(0, vy));
      ctx.clip();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(124,108,255,0.14)";
      for (var gx = -W; gx <= W * 2; gx += 64) {
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(gx, H + 40);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(34,211,238,0.10)";
      for (var gi = 1; gi <= 26; gi++) {
        var f = Math.pow(gi / 26, 2.4);
        var y = vy + (H - vy + 24) * f;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.restore();

      for (var i = 0; i < self.cols.length; i++) {
        var col = self.cols[i], s = 1 - col.depth * 0.72;
        col.headY += col.speed * dt;
        if (col.headY > H + 60) {
          col.headY = -60 - Math.random() * 120;
          col.speed = (130 + Math.random() * 320) * s;
          col.len = 6 + Math.floor(Math.random() * 16);
          col.color = self.PAL[Math.floor(Math.random() * self.PAL.length)];
          col.bright = Math.random() < 0.1;
          col.cellIdx = Math.floor(col.headY / (20 * s * 1.2));
        }
        var cellH = 20 * s * 1.2, targetIdx = Math.floor(col.headY / cellH);
        while (col.cellIdx < targetIdx) {
          col.chars.unshift(randChar(self.CHARS));
          if (col.chars.length > col.len) col.chars.pop();
          col.cellIdx++;
        }
      }

      var order = [];
      for (var o = 0; o < self.cols.length; o++) order.push(o);
      order.sort(function (a, b) { return self.cols[b].depth - self.cols[a].depth; });

      for (var k = 0; k < order.length; k++) {
        var col = self.cols[order[k]], s = 1 - col.depth * 0.72;
        var size = 20 * s, cellH = size * 1.2;
        var sx = vx + (col.edgeX - vx) * (1 - col.depth), sy = col.headY;
        ctx.font = "700 " + size.toFixed(1) + "px ui-monospace, Consolas, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (var c = 0; c < col.chars.length; c++) {
          var y = sy - c * cellH;
          if (y < -40) continue;
          var fade = 1 - c / col.len;
          ctx.fillStyle = "rgba(" + col.color + "," + (fade * 0.5).toFixed(3) + ")";
          ctx.fillText(col.chars[c], sx, y);
        }
        var pulse = 0.5 + 0.5 * Math.sin(t * 6 + col.edgeX * 0.1);
        var g = ctx.createRadialGradient(sx, sy, 0, sx, sy, size * 3.4);
        g.addColorStop(0, "rgba(" + col.color + "," + (0.28 + pulse * 0.2).toFixed(3) + ")");
        g.addColorStop(1, "rgba(" + col.color + ",0)");
        ctx.fillStyle = g;
        ctx.fillRect(sx - size * 3.4, sy - size * 3.4, size * 6.8, size * 6.8);
        ctx.fillStyle = col.bright ? "rgba(255,255,255,0.95)" : "rgba(" + col.color + ",0.95)";
        ctx.fillText(col.chars[0], sx, sy);
      }
    }
  };

  scenes.glyphCloud = {
    pts: [], links: [],
    GLYPHS: "{ } [ ] ( ) < > / | ; : * # % @ ? ! = + - _ . Z S A D B F N E".split(/\s+/),
    build: function () {
      var self = this, N = 95;
      self.pts = [];
      for (var i = 0; i < N; i++) {
        var roll = Math.random();
        self.pts.push({
          x: (Math.random() - 0.5) * 32,
          y: (Math.random() - 0.5) * 20,
          z: (Math.random() - 0.5) * 16,
          g: self.GLYPHS[Math.floor(Math.random() * self.GLYPHS.length)],
          c: roll < 0.4 ? 0 : roll < 0.8 ? 1 : 2,
          ph: Math.random() * Math.PI * 2,
          fs: 0.4 + Math.random() * 0.8,
          glow: Math.random() < 0.12,
        });
      }
      self.links = [];
      for (var a = 0; a < N; a++) {
        var bi = -1, bd = 1e9;
        for (var b = 0; b < N; b++) {
          if (a === b) continue;
          var dx = self.pts[a].x - self.pts[b].x, dy = self.pts[a].y - self.pts[b].y, dz = self.pts[a].z - self.pts[b].z;
          var dd = dx * dx + dy * dy + dz * dz;
          if (dd < bd) { bd = dd; bi = b; }
        }
        if (bi >= 0) self.links.push([a, bi]);
      }
    },
    draw: function (t, dt) {
      var self = this;
      var rotY = t * 0.10 + mX * 0.25, rotX = 0.12 + mY * 0.18;
      var cosR = Math.cos(rotY), sinR = Math.sin(rotY), cosT = Math.cos(rotX), sinT = Math.sin(rotX);
      function pr(p) {
        var bx = p.x + Math.sin(t * 0.6 + p.ph) * 0.5;
        var by = p.y + Math.cos(t * 0.7 + p.ph) * 0.5;
        var bz = p.z + Math.sin(t * 0.5 + p.ph * 2) * 0.4;
        var y1 = by * cosT - bz * sinT, z1 = by * sinT + bz * cosT;
        var x2 = bx * cosR - z1 * sinR, z2 = bx * sinR + z1 * cosR;
        var sc = 26 / (26 + z2);
        return { sx: CX + x2 * sc * 44, sy: CY + y1 * sc * 44, s: sc, z: z2 };
      }
      var P = [];
      for (var i = 0; i < self.pts.length; i++) P[i] = pr(self.pts[i]);

      for (var l = 0; l < self.links.length; l++) {
        var pa = P[self.links[l][0]], pb = P[self.links[l][1]], az = (pa.z + pb.z) / 2;
        var al = 0.04 + ((az + 8) / 16) * 0.18;
        ctx.strokeStyle = "rgba(124,108,255," + al.toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      }

      var order = [];
      for (var o = 0; o < self.pts.length; o++) order.push(o);
      order.sort(function (x, y) { return P[x].z - P[y].z; });
      var PAL = ["124, 108, 255", "34, 211, 238", "226, 232, 255"];

      for (var k = 0; k < order.length; k++) {
        var idx = order[k], p = self.pts[idx], prx = P[idx];
        if (prx.s < 0.1) continue;
        var size = 26 * p.fs * prx.s;
        if (size < 4) continue;
        var alpha = Math.min(1, (prx.z + 12) / 26) * 0.85;
        var col = PAL[p.c];
        if (p.glow) {
          var g = ctx.createRadialGradient(prx.sx, prx.sy, 0, prx.sx, prx.sy, size * 2.2);
          g.addColorStop(0, "rgba(" + col + ",0.35)");
          g.addColorStop(1, "rgba(" + col + ",0)");
          ctx.fillStyle = g;
          ctx.fillRect(prx.sx - size * 2.2, prx.sy - size * 2.2, size * 4.4, size * 4.4);
        }
        ctx.font = "700 " + size.toFixed(1) + "px ui-monospace, Consolas, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(" + col + "," + alpha.toFixed(3) + ")";
        ctx.fillText(p.g, prx.sx, prx.sy);
      }
    }
  };

  scenes.waves = {
    build: function () {},
    draw: function (t, dt) {
      var PAL = ["236, 72, 153", "167, 139, 250", "251, 191, 36"];

      for (var i = 0; i < 42; i++) {
        var sx = ((i * 7919) % W);
        var sy = ((i * 104729) % H);
        var a = 0.08 + 0.12 * (0.5 + 0.5 * Math.sin(t * (0.3 + (i % 5) * 0.11) + i));
        ctx.fillStyle = "rgba(251,191,36," + a.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy + Math.sin(t * 0.4 + i) * 14, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      for (var l = 0; l < 5; l++) {
        var amp = 26 + l * 16, yBase = CY + (l - 2) * 46;
        var sp = 0.6 + l * 0.12, fq = 0.0035 + l * 0.0009;
        var col = PAL[l % 3];
        ctx.beginPath();
        var started = false;
        for (var x = -40; x <= W + 40; x += 10) {
          var y = yBase + Math.sin(x * fq + t * sp) * amp + Math.sin(x * fq * 0.5 + t * sp * 0.7) * amp * 0.4;
          if (!started) { ctx.moveTo(x, y); started = true; }
          else ctx.lineTo(x, y);
        }
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "rgba(" + col + ",0.5)";
        ctx.stroke();
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(" + col + ",0.12)";
        ctx.stroke();
      }

      var g1 = ctx.createRadialGradient(CX - W * 0.25, CY - H * 0.3, 0, CX - W * 0.25, CY - H * 0.3, 300);
      g1.addColorStop(0, "rgba(236,72,153,0.12)");
      g1.addColorStop(1, "rgba(236,72,153,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(CX - W * 0.25 - 300, CY - H * 0.3 - 300, 600, 600);

      var g2 = ctx.createRadialGradient(CX + W * 0.25, CY + H * 0.25, 0, CX + W * 0.25, CY + H * 0.25, 320);
      g2.addColorStop(0, "rgba(251,191,36,0.10)");
      g2.addColorStop(1, "rgba(251,191,36,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(CX + W * 0.25 - 320, CY + H * 0.25 - 320, 640, 640);
    }
  };

  scenes.pulse = {
    sigs: [],
    build: function () { this.sigs = []; },
    draw: function (t, dt) {
      var self = this;
      var maxR = Math.max(W, H) * 0.75;

      if (Math.random() < dt * 2.2 && self.sigs.length < 40) {
        self.sigs.push({ ang: Math.random() * Math.PI * 2, sp: 50 + Math.random() * 150, dist: 0, life: 2.5 + Math.random() * 2 });
      }

      for (var r = 1; r <= 4; r++) {
        var rad = ((t * 40) + r * 90) % maxR;
        var al = 0.20 * (1 - rad / maxR);
        ctx.strokeStyle = "rgba(45,212,191," + al.toFixed(3) + ")";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(CX, CY, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      var pulse = 0.5 + 0.5 * Math.sin(t * 3);
      var core = ctx.createRadialGradient(CX, CY, 0, CX, CY, 70);
      core.addColorStop(0, "rgba(45,212,191," + (0.25 + pulse * 0.2).toFixed(3) + ")");
      core.addColorStop(1, "rgba(45,212,191,0)");
      ctx.fillStyle = core;
      ctx.fillRect(CX - 70, CY - 70, 140, 140);
      ctx.fillStyle = "rgba(52,211,153,0.9)";
      ctx.beginPath();
      ctx.arc(CX, CY, 4.5 + Math.sin(t * 3) * 1.2, 0, Math.PI * 2);
      ctx.fill();

      for (var i = self.sigs.length - 1; i >= 0; i--) {
        var s = self.sigs[i];
        s.dist += s.sp * dt;
        s.life -= dt;
        if (s.life <= 0) { self.sigs.splice(i, 1); continue; }
        var x = CX + Math.cos(s.ang) * s.dist, y = CY + Math.sin(s.ang) * s.dist;
        var al = Math.max(0, Math.min(1, s.life / 2.5));
        var tx = CX + Math.cos(s.ang) * Math.max(0, s.dist - s.sp * 0.12);
        var ty = CY + Math.sin(s.ang) * Math.max(0, s.dist - s.sp * 0.12);
        ctx.strokeStyle = "rgba(251,191,36," + (0.5 * al).toFixed(3) + ")";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = "rgba(251,191,36," + al.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(x, y, 2 + al, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(45,212,191," + (0.22 * al).toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(CX, CY, s.dist, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  };

  scenes.pulseGrid = {
    streams: [],
    parts: [],
    build: function () {
      var self = this;
      self.streams = [];
      self.parts = [];
      var spacing = 56;
      var rows = Math.ceil(H / spacing);
      for (var i = 0; i < 6; i++) {
        self.streams.push({
          y: (Math.floor(Math.random() * rows) + 0.5) * spacing,
          x: Math.random() * W,
          dir: Math.random() < 0.5 ? 1 : -1,
          sp: 90 + Math.random() * 140,
          len: 120 + Math.random() * 140,
          col: i % 2 === 0 ? "34, 211, 238" : "124, 108, 255",
        });
      }
      for (var j = 0; j < 34; j++) {
        self.parts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          sp: 6 + Math.random() * 16,
          sway: Math.random() * Math.PI * 2,
          r: 1 + Math.random() * 1.6,
        });
      }
    },
    draw: function (t, dt) {
      var self = this;
      var spacing = 56;
      var pulse = 0.5 + 0.5 * Math.sin(t * 1.7);

      var r = 0;
      for (var gy = 0; gy <= H; gy += spacing, r++) {
        var al = 0.055 + 0.03 * (0.5 + 0.5 * Math.sin(t * 1.2 + r * 0.5));
        ctx.strokeStyle = "rgba(124,108,255," + al.toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }
      var c = 0;
      for (var gx = 0; gx <= W; gx += spacing, c++) {
        var al2 = 0.055 + 0.03 * (0.5 + 0.5 * Math.sin(t * 1.2 + c * 0.5));
        ctx.strokeStyle = "rgba(34,211,238," + al2.toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }

      var nodeRow = 0;
      for (var ny = 0; ny <= H; ny += spacing, nodeRow++) {
        var nodeCol = 0;
        for (var nx = 0; nx <= W; nx += spacing, nodeCol++) {
          if (((nodeCol * 31 + nodeRow * 17) % 11) !== 0) continue;
          var np = 0.5 + 0.5 * Math.sin(t * (1.3 + (nodeCol % 4) * 0.17) + nodeRow * 0.9);
          var ncol = ((nodeCol + nodeRow) % 3) === 0 ? "34, 211, 238" : "124, 108, 255";
          var rad = 1.6 + np * 2;
          var g = ctx.createRadialGradient(nx, ny, 0, nx, ny, rad * 4.5);
          g.addColorStop(0, "rgba(" + ncol + "," + (0.28 * (0.35 + np * 0.65)).toFixed(3) + ")");
          g.addColorStop(1, "rgba(" + ncol + ",0)");
          ctx.fillStyle = g;
          ctx.fillRect(nx - rad * 4.5, ny - rad * 4.5, rad * 9, rad * 9);
          ctx.fillStyle = "rgba(" + ncol + "," + (0.4 + np * 0.5).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(nx, ny, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (var s = 0; s < self.streams.length; s++) {
        var st = self.streams[s];
        st.x += st.dir * st.sp * dt;
        var head = st.x, tail = st.x - st.dir * st.len;
        var grad = ctx.createLinearGradient(tail, 0, head, 0);
        grad.addColorStop(0, "rgba(" + st.col + ",0)");
        grad.addColorStop(1, "rgba(" + st.col + ",0.75)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tail, st.y);
        ctx.lineTo(head, st.y);
        ctx.stroke();
        var hb = 0.5 + 0.5 * Math.sin(t * 6 + s);
        ctx.fillStyle = "rgba(" + st.col + "," + (0.6 + hb * 0.4).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(head, st.y, 2.2 + hb, 0, Math.PI * 2);
        ctx.fill();
        if (st.x < -st.len - 40 || st.x > W + st.len + 40) {
          st.x = st.dir > 0 ? -st.len - 20 : W + st.len + 20;
        }
      }

      for (var p = 0; p < self.parts.length; p++) {
        var pt = self.parts[p];
        pt.y -= pt.sp * dt;
        pt.x += Math.sin(t * 0.7 + pt.sway) * 8 * dt;
        var pa = 0.12 + 0.12 * (0.5 + 0.5 * Math.sin(t * 1.1 + p));
        ctx.fillStyle = "rgba(165,180,252," + pa.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        if (pt.y < -10) {
          pt.y = H + 10;
          pt.x = Math.random() * W;
        }
      }

      var cg = ctx.createRadialGradient(CX, CY * 0.5, 0, CX, CY * 0.5, Math.max(W, H) * 0.42);
      cg.addColorStop(0, "rgba(124,108,255," + (0.05 + pulse * 0.03).toFixed(3) + ")");
      cg.addColorStop(1, "rgba(124,108,255,0)");
      ctx.fillStyle = cg;
      ctx.fillRect(CX - Math.max(W, H) * 0.42, CY * 0.5 - Math.max(W, H) * 0.42, Math.max(W, H) * 0.84, Math.max(W, H) * 0.84);
    }
  };

  // ================= scene selection =================
  function detectScene() {
    var p = window.location.pathname;
    if (p === "/" || p === "") return "globeConnect";
    if (p.indexOf("/services") === 0) return "codeRain";
    if (p.indexOf("/projects") === 0 || p.indexOf("/project/") === 0 || p.indexOf("/demos") === 0) return "glyphCloud";
    if (p.indexOf("/about") === 0) return "waves";
    if (p.indexOf("/contact") === 0) return "pulse";
    if (p.indexOf("/admin") === 0) return "pulseGrid";
    return "globeConnect";
  }

  var scene = scenes[detectScene()] || scenes.globeConnect;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    CX = W / 2;
    CY = H * 0.44;
    if (scene && scene.build) scene.build();
  }
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", function (e) {
    mX = (e.clientX / W) * 2 - 1;
    mY = (e.clientY / H) * 2 - 1;
  });
  resize();

  // ================= spacecraft flyby + globe destruction =================
  var CRAFT_DEFS = [
    { name: "fighter", scale: 1, speed: 1.15, body: "#c8d3f0", accent: "#7c6cff", trail: "34,211,238", flame: "34,211,238" },
    { name: "cruiser", scale: 1.9, speed: 0.5, body: "#8a9bc0", accent: "#fbbf24", trail: "124,108,255", flame: "251,191,36" },
    { name: "ufo", scale: 1.4, speed: 0.75, body: "#a5b4fc", accent: "#22d3ee", trail: "34,211,238", flame: "34,211,238" },
    { name: "drone", scale: 0.7, speed: 1.7, body: "#e2e8f0", accent: "#fbbf24", trail: "249,115,22", flame: "249,115,22" },
  ];
  var crafts = [];
  var craftTimer = 12;

  function spawnCraft() {
    var fromLeft = Math.random() < 0.5;
    var cfg = CRAFT_DEFS[Math.floor(Math.random() * CRAFT_DEFS.length)];
    var mid = CY + (Math.random() - 0.5) * H * 0.18;
    crafts.push({
      cfg: cfg,
      t: 0,
      dur: (5 + Math.random() * 2.5) / cfg.speed,
      p0: { x: fromLeft ? -110 * cfg.scale : W + 110 * cfg.scale, y: mid + (Math.random() - 0.5) * 60 },
      p1: { x: fromLeft ? W + 110 * cfg.scale : -110 * cfg.scale, y: mid + (Math.random() - 0.5) * 60 },
      ph: Math.random() * Math.PI * 2,
      amp: 14 + Math.random() * 20,
      trail: [],
      pos: null,
      fired: false,
    });
  }

  function updateCrafts(dt) {
    if (crafts.length < 2) {
      craftTimer -= dt;
      if (craftTimer <= 0) {
        spawnCraft();
        craftTimer = 14 + Math.random() * 18;
      }
    }
    for (var i = crafts.length - 1; i >= 0; i--) {
      var c = crafts[i];
      c.t += dt;
      if (c.t >= c.dur) { crafts.splice(i, 1); continue; }
      var u = Math.min(1, c.t / c.dur);
      var x = c.p0.x + (c.p1.x - c.p0.x) * u;
      var y = c.p0.y + (c.p1.y - c.p0.y) * u + Math.sin(u * Math.PI * 2 + c.ph) * c.amp;
      c.trail.push({ x: x, y: y });
      if (c.trail.length > 26) c.trail.shift();
      c.pos = { x: x, y: y };

      if (!c.fired && scene && scene.R) {
        var dx = x - CX, dy = y - CY;
        if (Math.sqrt(dx * dx + dy * dy) < scene.R) {
          c.fired = true;
          triggerExplosion(CX + (Math.random() - 0.5) * 30, CY + (Math.random() - 0.5) * 30);
        }
      }
    }
  }

  function drawCraft(c) {
    var cfg = c.cfg;
    var trail = c.trail;
    for (var i = 1; i < trail.length; i++) {
      var a = i / trail.length;
      ctx.strokeStyle = "rgba(" + cfg.trail + "," + (a * 0.45).toFixed(3) + ")";
      ctx.lineWidth = 3 * cfg.scale - a * 2.4 * cfg.scale;
      ctx.beginPath();
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
      ctx.lineTo(trail[i].x, trail[i].y);
      ctx.stroke();
    }

    var p = c.pos;
    var dx = trail.length > 1 ? trail[trail.length - 1].x - trail[trail.length - 2].x : (c.p1.x - c.p0.x);
    var dy = trail.length > 1 ? trail[trail.length - 1].y - trail[trail.length - 2].y : 0;
    var ang = Math.atan2(dy, dx);
    var s = cfg.scale;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);

    if (cfg.name === "ufo") {
      var pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.008);
      var fl2 = (14 + Math.random() * 8) * s;
      ctx.fillStyle = "rgba(34,211,238,0.8)";
      ctx.beginPath();
      ctx.moveTo(-16 * s, 0);
      ctx.lineTo(-16 * s - fl2, -4 * s);
      ctx.lineTo(-16 * s - fl2, 4 * s);
      ctx.closePath();
      ctx.fill();
      var dg = ctx.createRadialGradient(6 * s, -5 * s, 0, 6 * s, -5 * s, 8 * s);
      dg.addColorStop(0, "rgba(34,211,238," + (0.6 + pulse * 0.3).toFixed(3) + ")");
      dg.addColorStop(1, "rgba(34,211,238,0)");
      ctx.fillStyle = dg;
      ctx.fillRect(6 * s - 8 * s, -5 * s - 8 * s, 16 * s, 16 * s);
      ctx.fillStyle = cfg.body;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14 * s, 5.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = cfg.accent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10 * s, 4 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (var L = 0; L < 4; L++) {
        var la = performance.now() * 0.006 + (L / 4) * Math.PI * 2;
        ctx.fillStyle = "rgba(251,191,36,0.9)";
        ctx.beginPath();
        ctx.arc(Math.cos(la) * 11 * s, Math.sin(la) * 3.4 * s, 1.3 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cfg.name === "cruiser") {
      var fl3 = 16 + Math.random() * 7;
      for (var E = 0; E < 2; E++) {
        var oy = E === 0 ? -5 * s : 5 * s;
        ctx.fillStyle = "rgba(251,191,36,0.9)";
        ctx.beginPath();
        ctx.moveTo(-20 * s, oy);
        ctx.lineTo(-20 * s - fl3, oy - 3 * s);
        ctx.lineTo(-20 * s - fl3, oy + 3 * s);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = cfg.body;
      ctx.beginPath();
      ctx.moveTo(26 * s, 0);
      ctx.lineTo(-10 * s, 7 * s);
      ctx.lineTo(-18 * s, 7 * s);
      ctx.lineTo(-18 * s, -7 * s);
      ctx.lineTo(-10 * s, -7 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = cfg.accent;
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(-16 * s, 0);
      ctx.lineTo(20 * s, 0);
      ctx.stroke();
      ctx.fillStyle = "#6b5bff";
      ctx.beginPath();
      ctx.moveTo(2 * s, -5 * s);
      ctx.lineTo(10 * s, -13 * s);
      ctx.lineTo(16 * s, -4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#22d3ee";
      ctx.beginPath();
      ctx.ellipse(12 * s, -1.5 * s, 4 * s, 2.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (cfg.name === "drone") {
      var fl4 = 9 + Math.random() * 5;
      ctx.fillStyle = "rgba(249,115,22,0.9)";
      ctx.beginPath();
      ctx.moveTo(-7 * s, 0);
      ctx.lineTo(-7 * s - fl4, -2 * s);
      ctx.lineTo(-7 * s - fl4, 2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = cfg.body;
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(-4 * s, 0); ctx.lineTo(4 * s, 0);
      ctx.moveTo(-2 * s, -2 * s); ctx.lineTo(0, 0);
      ctx.moveTo(-2 * s, 2 * s); ctx.lineTo(0, 0);
      ctx.stroke();
      ctx.fillStyle = cfg.body;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5 * s, 3 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      var spin = performance.now() * 0.03;
      for (var R2 = 0; R2 < 4; R2++) {
        var ra = R2 * Math.PI / 2 + spin;
        var rx = Math.cos(ra) * 6 * s, ry = Math.sin(ra) * 3 * s;
        ctx.strokeStyle = "rgba(251,191,36,0.7)";
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath();
        ctx.moveTo(rx - 3 * s, ry);
        ctx.lineTo(rx + 3 * s, ry);
        ctx.stroke();
      }
      var blink = (Math.sin(performance.now() * 0.01) + 1) / 2;
      ctx.fillStyle = "rgba(34,211,238," + (0.4 + blink * 0.6).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(4 * s, 0, 1.6 * s, 0, Math.PI * 2);
      ctx.fill();
    } else {
      var fl = (10 + Math.random() * 5) * s;
      ctx.fillStyle = "rgba(" + cfg.flame + ",0.9)";
      ctx.beginPath();
      ctx.moveTo(-11 * s, 0);
      ctx.lineTo(-11 * s - fl, -3 * s);
      ctx.lineTo(-11 * s - fl, 3 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = cfg.body;
      ctx.beginPath();
      ctx.moveTo(16 * s, 0);
      ctx.lineTo(-8 * s, 5 * s);
      ctx.lineTo(-10 * s, 0);
      ctx.lineTo(-8 * s, -5 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = cfg.accent;
      ctx.beginPath();
      ctx.moveTo(2 * s, 0);
      ctx.lineTo(-8 * s, 10 * s);
      ctx.lineTo(-6 * s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(2 * s, 0);
      ctx.lineTo(-8 * s, -10 * s);
      ctx.lineTo(-6 * s, 0);
      ctx.closePath();
      ctx.fill();
      var cg = ctx.createRadialGradient(8 * s, 0, 0, 8 * s, 0, 4 * s);
      cg.addColorStop(0, "rgba(34,211,238,0.95)");
      cg.addColorStop(1, "rgba(34,211,238,0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(8 * s, 0, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawCrafts() {
    for (var i = 0; i < crafts.length; i++) drawCraft(crafts[i]);
  }

  // explosion system
  var explosions = [];
  var shake = { amp: 0, t: 0, dur: 0.6 };

  function triggerExplosion(x, y) {
    var n = 16 + Math.floor(Math.random() * 12);
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = 60 + Math.random() * 320;
      explosions.push({
        kind: "spark",
        x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 40,
        life: 0.7 + Math.random() * 0.9,
        age: 0,
        size: 1.5 + Math.random() * 2.6,
        col: Math.random() < 0.4 ? "251, 191, 36" : Math.random() < 0.5 ? "249, 115, 22" : "226, 232, 255",
      });
    }
    for (var r = 0; r < 3; r++) {
      explosions.push({ kind: "ring", x: x, y: y, life: 0.6 + r * 0.15, age: 0, delay: r * 0.06, max: 120 + r * 60 });
    }
    explosions.push({ kind: "flash", life: 0.35, age: 0 });
    shake.amp = 4;
    shake.t = shake.dur;

    if (scene === scenes.globeConnect) {
      var self = scene;
      self.damage++;
      var ddx = (x - CX) / self.R, ddy = (y - CY) / self.R;
      if (ddx * ddx + ddy * ddy < 1) {
        var dzz = Math.sqrt(1 - ddx * ddx - ddy * ddy);
        var ang2 = self.angle + mX * 0.35, tilt2 = 0.42 + mY * 0.25;
        var cY = Math.cos(ang2), sY = Math.sin(ang2);
        var cT = Math.cos(tilt2), sT = Math.sin(tilt2);
        var qx = ddx * cY + dzz * sY;
        var qz = -ddx * sY + dzz * cY;
        var wy = ddy * cT + qz * sT;
        var wz = -ddy * sT + qz * cT;
        var wl = Math.sqrt(qx * qx + wy * wy + wz * wz) || 1;
        var imp = { x: qx / wl, y: wy / wl, z: wz / wl };
        self.scars.push({ x: imp.x, y: imp.y, z: imp.z, age: 0, seed: Math.random() * 6.28, rad: 0.11 + Math.random() * 0.06 });
        for (var mi = self.map.length - 1; mi >= 0; mi--) {
          var mp = self.map[mi];
          var dot = mp.x * imp.x + mp.y * imp.y + mp.z * imp.z;
          if (dot > 0.92) {
            var scd = self.map.splice(mi, 1)[0];
            var ox = scd.x - imp.x, oy = scd.y - imp.y, oz = scd.z - imp.z;
            var ol = Math.sqrt(ox * ox + oy * oy + oz * oz) || 1;
            self.debris.push({
              x: scd.x, y: scd.y, z: scd.z,
              vx: ox / ol, vy: oy / ol, vz: oz / ol,
              sp: 0.55 + Math.random() * 0.75,
              age: 0, life: 1.6 + Math.random() * 1.2,
              sz: 0.9 + Math.random() * 1.2,
            });
          }
        }
      }
    }
  }

  function updateExplosions(dt) {
    for (var i = explosions.length - 1; i >= 0; i--) {
      var e = explosions[i];
      e.age += dt;
      if (e.age >= e.life) { explosions.splice(i, 1); continue; }
      if (e.kind === "spark") {
        e.vx *= 1 - 1.6 * dt;
        e.vy *= 1 - 1.6 * dt;
        e.vy += 60 * dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
      }
    }
    if (shake.t > 0) {
      shake.t -= dt;
      shake.amp = Math.max(0, shake.amp * (1 - 2.2 * dt));
    }
  }

  function drawExplosions() {
    for (var i = 0; i < explosions.length; i++) {
      var e = explosions[i];
      if (e.kind === "flash") {
        var fa = 1 - e.age / e.life;
        ctx.fillStyle = "rgba(255,196,120," + (fa * 0.32).toFixed(3) + ")";
        ctx.fillRect(0, 0, W, H);
        continue;
      }
      if (e.kind === "ring") {
        if (e.age < e.delay) continue;
        var u = (e.age - e.delay) / (e.life - e.delay);
        var rad = e.max * u;
        var al = (1 - u) * 0.7;
        ctx.strokeStyle = "rgba(251,191,36," + al.toFixed(3) + ")";
        ctx.lineWidth = 3 * (1 - u) + 1;
        ctx.beginPath();
        ctx.arc(e.x, e.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(249,115,22," + (al * 0.6).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(e.x, e.y, rad * 0.8, 0, Math.PI * 2);
        ctx.stroke();
        continue;
      }
      var sa = 1 - e.age / e.life;
      ctx.fillStyle = "rgba(" + e.col + "," + sa.toFixed(3) + ")";
      ctx.fillRect(e.x - e.size / 2, e.y - e.size / 2, e.size, e.size);
    }
  }

  // ================= main loop =================
  var t0 = performance.now(), last = t0;

  function animate() {
    requestAnimationFrame(animate);
    var now = performance.now();
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    var t = (now - t0) / 1000;

    var u = fxState(now);
    if (fx.active) updateFx(dt);
    var onGlobe = scene === scenes.globeConnect;
    if (onGlobe) {
      updateCrafts(dt);
      updateExplosions(dt);
    }
    var zoom = 1;
    if (fx.active) {
      var uu = Math.min(1, u);
      var k = fx.fly ? uu * uu * (3 - 2 * uu) : Math.sin(Math.PI * uu);
      zoom = 1 + k * (fx.zoomMax - 1);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (shake.t > 0) {
      var sk = shake.t / shake.dur;
      var amp = shake.amp * sk;
      ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
    }
    ctx.translate(CX, CY);
    ctx.scale(zoom, zoom);
    ctx.translate(-CX, -CY);
    if (scene && scene.draw) scene.draw(t, dt);
    if (onGlobe) {
      drawCrafts();
      drawExplosions();
    }
    ctx.restore();

    if (holo.active) drawHolo(now);
    if (fx.active) drawFx(u, fx.power);
  }
  animate();
})();

// ================= hero constellation (mouse-linked particle network) =================
(function () {
  var canvas = document.getElementById("constellation");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var W = 0, H = 0, dpr = 1, N = 58, LINK = 140, MOUSE_LINK = 200;
  var pts = [];
  var mouse = { x: -1e4, y: -1e4 };

  function build() {
    var r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pts = [];
    for (var i = 0; i < N; i++) {
      pts.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.5) * 14,
        r: 0.8 + Math.random() * 1.8,
        tw: 0.5 + Math.random() * 2,
        ph: Math.random() * Math.PI * 2,
      });
    }
  }

  window.addEventListener("resize", build);
  window.addEventListener("mousemove", function (e) {
    var r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });

  var lastT = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    var t = now / 1000;
    ctx.clearRect(0, 0, W, H);

    for (var i = 0; i < N; i++) {
      var p = pts[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < -24) p.x = W + 24; else if (p.x > W + 24) p.x = -24;
      if (p.y < -24) p.y = H + 24; else if (p.y > H + 24) p.y = -24;
    }

    for (var i = 0; i < N; i++) {
      for (var j = i + 1; j < N; j++) {
        var a = pts[i], b = pts[j];
        var dx = a.x - b.x, dy = a.y - b.y;
        var d2 = dx * dx + dy * dy;
        if (d2 < LINK * LINK) {
          var d = Math.sqrt(d2);
          var al = (1 - d / LINK) * 0.34;
          ctx.strokeStyle = "rgba(124,108,255," + al.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (var i = 0; i < N; i++) {
      var p = pts[i];
      var dxm = p.x - mouse.x, dym = p.y - mouse.y;
      var dm2 = dxm * dxm + dym * dym;
      if (dm2 < MOUSE_LINK * MOUSE_LINK) {
        var dm = Math.sqrt(dm2);
        var am = (1 - dm / MOUSE_LINK) * 0.55;
        ctx.strokeStyle = "rgba(34,211,238," + am.toFixed(3) + ")";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }

    for (var i = 0; i < N; i++) {
      var p = pts[i];
      var a = 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * p.tw + p.ph));
      ctx.fillStyle = "rgba(147,197,253," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  build();
  requestAnimationFrame(frame);
})();

// ================= interactive explore-the-sheet terminal =================
(function () {
  var root = document.getElementById("term-root");
  var body = document.getElementById("term-body");
  if (!root || !body) return;

  var PROM = "zensofto@dev:~$";
  var CMDS = ["help", "stack", "process", "projects", "deploy", "about", "contact", "clear"];
  var buf = "";
  var history = [];
  var hIdx = -1;
  var q = [];
  var typing = false;
  var inputLine = null;

  function span(text, cls) {
    var s = document.createElement("span");
    if (cls) s.className = cls;
    s.textContent = text;
    return s;
  }
  function cursor() {
    var c = document.createElement("span");
    c.className = "c-cursor";
    c.textContent = "▊";
    return c;
  }
  function scroll() { body.scrollTop = body.scrollHeight; }
  function resetInput() {
    inputLine = document.createElement("div");
    inputLine.className = "c-line";
    body.appendChild(inputLine);
    drawInput();
    scroll();
  }
  function drawInput() {
    if (!inputLine) return;
    inputLine.textContent = "";
    inputLine.appendChild(span(PROM, "c-p"));
    inputLine.appendChild(span(" ", null));
    inputLine.appendChild(span(buf, "c-w"));
    inputLine.appendChild(cursor());
  }
  function trim() {
    while (body.children.length > 140 && inputLine && inputLine.previousElementSibling) {
      body.removeChild(body.firstElementChild);
    }
  }

  function pump() {
    if (typing || !q.length) return;
    typing = true;
    var s = q.shift();
    if (s.t === "wait") {
      window.setTimeout(function () { typing = false; pump(); }, s.ms);
      return;
    }
    if (s.t === "call") {
      s.fn();
      typing = false;
      pump();
      return;
    }
    var d = document.createElement("div");
    d.className = "c-line";
    body.insertBefore(d, inputLine);
    scroll();
    trim();
    if (s.t === "line") {
      d.appendChild(span(s.text, s.cls || null));
      typing = false;
      pump();
      return;
    }
    if (s.t === "multi") {
      for (var i = 0; i < s.parts.length; i++) d.appendChild(span(s.parts[i][0], s.parts[i][1] || null));
      typing = false;
      pump();
      return;
    }
    var ch = 0;
    function step() {
      d.appendChild(span(s.text.charAt(ch), s.cls || null));
      ch++;
      if (ch < s.text.length) {
        window.setTimeout(step, 5 + Math.random() * 22);
      } else {
        typing = false;
        pump();
      }
    }
    step();
  }
  function out(text, cls, typed) { q.push({ t: typed ? "type" : "line", text: text, cls: cls || null }); }
  function wait(ms) { q.push({ t: "wait", ms: ms }); }

  function run(raw) {
    var cmd = raw.trim().toLowerCase().replace(/\s+/g, " ");
    if (cmd !== "clear") q.push({ t: "multi", parts: [[PROM, "c-p"], [" " + raw, "c-w"]] });
    if (cmd === "") { pump(); return; }
    switch (cmd) {
      case "help":
        out("available commands:", "c-m");
        wait(90);
        out("  help       show this list", "c-d");
        out("  stack      technologies we work with", "c-d");
        out("  process    how we build your product", "c-d");
        out("  projects   what we have shipped", "c-d");
        out("  deploy     watch a live deploy", "c-d");
        out("  about      who zensofto is", "c-d");
        out("  contact    how to reach us", "c-d");
        out("  clear      wipe the console", "c-d");
        break;
      case "stack": {
        var chips = document.querySelectorAll(".tech-chip");
        var names = [];
        for (var i = 0; i < chips.length && i < 18; i++) {
          var t = chips[i].textContent.trim();
          if (t === "and more...") continue;
          if (names.indexOf(t) === -1) names.push(t);
        }
        out("stack loaded — " + names.length + " technologies", "c-m");
        wait(120);
        for (var j = 0; j < names.length; j++) out("  \u25b8 " + names[j], "c-s");
        break;
      }
      case "process": {
        var steps = document.querySelectorAll(".process-card h3");
        out("our build process — " + steps.length + " phases", "c-m");
        wait(120);
        for (var k = 0; k < steps.length; k++) out("  " + (k + 1) + ". " + steps[k].textContent.trim(), "c-f");
        break;
      }
      case "projects":
        out("50+ projects shipped across web, mobile, SaaS & AI", "c-g");
        wait(120);
        out("\u25b8 explore them at /projects", "c-m");
        break;
      case "deploy":
        out("> bundling modules...", "c-d");
        wait(160);
        out("\u2713 frontend   (1.2s)", "c-g");
        out("\u2713 backend    (1.8s)", "c-g");
        out("\u2713 api ready on :3000", "c-g");
        wait(200);
        out("> deploying to production...", "c-d");
        wait(220);
        out("\u2192 live \u2014 99.9% uptime", "c-p");
        break;
      case "about":
        out("zensofto designs and engineers web apps, mobile products, SaaS platforms and AI-powered solutions.", "c-f");
        break;
      case "contact":
        out("hello@zensofto.com", "c-g");
        wait(90);
        out("Bengaluru, India", "c-m");
        break;
      case "clear":
        q.push({
          t: "call", fn: function () {
            body.textContent = "";
            resetInput();
          }
        });
        break;
      default:
        out("command not found: " + cmd, "c-k");
        wait(80);
        out("  type \"help\" to see what you can explore", "c-d");
    }
    pump();
  }

  function complete() {
    var pre = buf.toLowerCase();
    var matches = [];
    for (var i = 0; i < CMDS.length; i++) {
      if (CMDS[i].indexOf(pre) === 0) matches.push(CMDS[i]);
    }
    if (matches.length === 1) { buf = matches[0]; drawInput(); }
  }

  root.addEventListener("click", function () { root.focus(); });
  root.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      history.push(buf);
      hIdx = history.length;
      run(buf);
      buf = "";
      drawInput();
    } else if (e.key === "Backspace") {
      e.preventDefault();
      buf = buf.slice(0, -1);
      drawInput();
    } else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length) { hIdx = Math.max(0, hIdx - 1); buf = history[hIdx]; drawInput(); }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIdx < history.length - 1) { hIdx++; buf = history[hIdx]; drawInput(); }
      else { hIdx = history.length; buf = ""; drawInput(); }
    } else if (e.key.length === 1) {
      e.preventDefault();
      buf += e.key;
      drawInput();
    }
  });

  var hints = root.querySelectorAll(".term-hint");
  for (var hi = 0; hi < hints.length; hi++) {
    hints[hi].addEventListener("click", function () {
      run(this.getAttribute("data-cmd") || "help");
      root.focus();
    });
  }

  resetInput();
  wait(400);
  out("zensofto interactive shell \u2014 explore the build", "c-m");
  wait(100);
  out("hint: press Tab, type a command, or click the chips below", "c-d");
  wait(150);
  run("help");
})();

// ================= glitch / morph headlines =================
(function () {
  var GLYPHS = "!<>-_\\/[]{}—=+*^?#";
  var els = [];
  var found = document.querySelectorAll(".section-title, .manifesto-lead, .page-title, .hero-title");
  for (var i = 0; i < found.length; i++) els.push(found[i]);
  if (!els.length) return;

  function totalText(html) {
    var n = 0, i = 0;
    while (i < html.length) {
      if (html[i] === "<") { var e = html.indexOf(">", i); i = e === -1 ? html.length : e + 1; continue; }
      if (html[i] === "&") { var s = html.indexOf(";", i); if (s !== -1 && s - i < 8) { i = s + 1; continue; } }
      n++; i++;
    }
    return n;
  }

  function scramble(html, u, total) {
    var out = "", i = 0, idx = 0;
    var reveal = u * total;
    while (i < html.length) {
      if (html[i] === "<") {
        var e = html.indexOf(">", i);
        if (e === -1) { out += html.slice(i); break; }
        out += html.slice(i, e + 1); i = e + 1; continue;
      }
      if (html[i] === "&") {
        var s = html.indexOf(";", i);
        if (s !== -1 && s - i < 8) { out += html.slice(i, s + 1); i = s + 1; continue; }
      }
      var c = html[i];
      if (idx >= reveal) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      else if (idx >= reveal - 3 && Math.random() < 0.5) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      else out += c;
      idx++; i++;
    }
    return out;
  }

  function animate(el, orig) {
    var total = totalText(orig);
    var dur = 600 + Math.min(total * 16, 700);
    var start = performance.now();
    el.classList.add("is-glitching");
    function step(now) {
      var u = Math.min(1, (now - start) / dur);
      el.innerHTML = scramble(orig, u, total);
      if (u < 1) requestAnimationFrame(step);
      else { el.innerHTML = orig; el.classList.remove("is-glitching"); }
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        animate(en.target, en.target.innerHTML);
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  }
})();
