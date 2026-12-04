/* Lamma login - burgundy paper heart reveal (Canvas 2D).
   A textured burgundy sheet tears open from the centre into a heart with ragged edges and curled flaps,
   revealing "Lamma". It loops while the visitor signs in; LammaReveal.finish() plays the full reveal
   after a successful login. Any failure falls back to a static name and never blocks the form. */
(function () {
    const stage = document.querySelector(".lr-stage");
    const canvas = document.getElementById("lrCanvas");
    const noop = { finish: () => Promise.resolve(), stop() {} };
    if (!stage || !canvas) { window.LammaReveal = noop; return; }

    let ctx;
    try { ctx = canvas.getContext("2d"); } catch (_) { ctx = null; }
    if (!ctx) { stage.classList.add("is-fallback"); window.LammaReveal = noop; return; }

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const LOOP = { still: 700, open: 3600, hold: 2200, reset: 1100 };
    const LOOP_TOTAL = LOOP.still + LOOP.open + LOOP.hold + LOOP.reset;
    const OPEN_TO = 0.78;

    let W = 0, H = 0, dpr = 1, paper = null, seed = 1, edge = null, flaps = null;
    let loopStart = performance.now(), raf = 0, mode = reduce ? "static" : "loop";
    let finishFrom = 0, finishStart = 0, finishResolve = null, lastP = 0;

    /* ---------- deterministic randomness (new tear shape each loop) ---------- */
    function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

    function buildTear() {
        const r = rng(seed * 7919 + 13);
        const N = 260;
        // Ragged edge: a few low-frequency waves + fine random fibre jitter.
        const waves = [5, 9, 14, 23, 37].map(k => ({ k, a: (0.012 + r() * 0.02) * (k < 10 ? 1.4 : 0.7), ph: r() * Math.PI * 2 }));
        edge = new Float32Array(N);
        for (let i = 0; i < N; i++) {
            const t = (i / N) * Math.PI * 2;
            let n = 0;
            for (const w of waves) n += w.a * Math.sin(w.k * t + w.ph);
            n += (r() - 0.5) * 0.028;
            edge[i] = n;
        }
        // Flaps: torn pieces of paper that fold back around the opening.
        flaps = [];
        const count = 7;
        for (let j = 0; j < count; j++) {
            const centre = (j + 0.25 + r() * 0.5) / count;
            flaps.push({ c: centre, span: 0.045 + r() * 0.035, len: 0.17 + r() * 0.12, delay: r() * 0.25, twist: (r() - 0.5) * 0.5 });
        }
    }

    /* ---------- geometry ---------- */
    function heartPoint(t) { // classic heart curve, y up -> canvas y down
        const s = Math.sin(t);
        return [16 * s * s * s, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
    }
    function geom() {
        // Full-page background: on wide screens the heart sits in the left part (the form card is on the right);
        // on tall screens it sits in the top part above the card.
        if (W > H * 1.1) { const m = Math.min(W * 0.6, H); return { cx: W * 0.33, cy: H * 0.48, unit: (m * 0.86) / 34 }; }
        const m = Math.min(W, H * 0.26);
        return { cx: W * 0.5, cy: H * 0.125, unit: (m * 0.92) / 34 };
    }
    // Outline of the opening for progress p (0 = closed, 1 = fully open heart, >1 grows past the frame).
    function holePoints(p) {
        const { cx, cy, unit } = geom();
        const N = edge.length, pts = new Array(N);
        const grow = Math.max(0, p);
        for (let i = 0; i < N; i++) {
            const t = (i / N) * Math.PI * 2;
            const [hx, hy] = heartPoint(t);
            // While small, the tear is narrower and taller - like a slit being pulled apart.
            const squeeze = 0.35 + 0.65 * Math.min(1, grow * 1.6);
            const k = unit * grow * (1 + edge[i] * (1.1 - Math.min(1, grow) * 0.3));
            pts[i] = [cx + hx * k * squeeze, cy + (hy + 2.5) * k];
        }
        return pts;
    }
    function tracePath(c, pts) {
        c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
        c.closePath();
    }

    /* ---------- paper texture (built once per size) ---------- */
    function buildPaper() {
        const c = document.createElement("canvas");
        c.width = W; c.height = H;
        const g = c.getContext("2d");
        const base = g.createLinearGradient(0, 0, W * 0.4, H);
        base.addColorStop(0, "#7E0E17");
        base.addColorStop(0.55, "#700B12");
        base.addColorStop(1, "#560810");
        g.fillStyle = base; g.fillRect(0, 0, W, H);

        // Soft vertical drape folds, like the sheet hanging on a wall.
        const r = rng(4242);
        for (let i = 0; i < 9; i++) {
            const x = r() * W, w = W * (0.04 + r() * 0.09);
            const fold = g.createLinearGradient(x - w, 0, x + w, 0);
            fold.addColorStop(0, "rgba(0,0,0,0)");
            fold.addColorStop(0.45, `rgba(255,170,150,${0.025 + r() * 0.03})`);
            fold.addColorStop(0.55, `rgba(30,0,0,${0.05 + r() * 0.06})`);
            fold.addColorStop(1, "rgba(0,0,0,0)");
            g.fillStyle = fold; g.fillRect(x - w, 0, w * 2, H);
        }
        // Fibres.
        g.lineCap = "round";
        for (let i = 0; i < Math.round(W * H / 2600); i++) {
            const x = r() * W, y = r() * H, len = 3 + r() * 14 * dpr, a = r() * Math.PI;
            g.strokeStyle = r() > 0.5 ? `rgba(255,200,190,${0.03 + r() * 0.04})` : `rgba(20,0,0,${0.05 + r() * 0.06})`;
            g.lineWidth = (0.4 + r() * 0.8) * dpr;
            g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
        }
        // Grain.
        try {
            const img = g.getImageData(0, 0, W, H), d = img.data;
            for (let i = 0; i < d.length; i += 4) {
                const n = (Math.random() - 0.5) * 16;
                d[i] += n; d[i + 1] += n * 0.6; d[i + 2] += n * 0.6;
            }
            g.putImageData(img, 0, 0);
        } catch (_) { /* grain is optional */ }
        // Warm key light from the upper left, darker corners.
        const light = g.createRadialGradient(W * 0.28, H * 0.18, 0, W * 0.28, H * 0.18, Math.max(W, H) * 0.9);
        light.addColorStop(0, "rgba(255,190,160,0.16)");
        light.addColorStop(0.5, "rgba(255,150,120,0.04)");
        light.addColorStop(1, "rgba(0,0,0,0.30)");
        g.fillStyle = light; g.fillRect(0, 0, W, H);
        paper = c;
    }

    /* ---------- one frame ---------- */
    function drawReveal(p, textScale, textAlpha) {
        const { cx, cy, unit } = geom();
        const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.6);
        bg.addColorStop(0, "#5C0812");
        bg.addColorStop(0.6, "#3E0007");
        bg.addColorStop(1, "#2A0004");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        // Warm glow behind the name.
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, unit * 18);
        glow.addColorStop(0, "rgba(255,190,170,0.18)");
        glow.addColorStop(1, "rgba(255,190,170,0)");
        ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

        if (textAlpha > 0) {
            const size = unit * 8.2 * textScale;
            ctx.save();
            ctx.globalAlpha = textAlpha;
            ctx.font = `400 ${size}px "Edwardian Script ITC", "Great Vibes", cursive`;
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 18 * dpr; ctx.shadowOffsetY = 4 * dpr;
            ctx.fillStyle = "#F7EAE6";
            ctx.fillText("Élora", cx, cy + unit * 3.4);
            ctx.restore();
        }
    }

    function drawPaperWithHole(pts) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        if (pts) tracePath(ctx, pts);
        ctx.clip("evenodd");
        ctx.drawImage(paper, 0, 0);
        // Thickness/shadow cast by the paper onto the revealed layer, just outside the hole edge.
        ctx.restore();
        if (!pts) return;
        // Inner shadow inside the hole (the paper sits in front of the name).
        ctx.save();
        ctx.beginPath(); tracePath(ctx, pts); ctx.clip();
        ctx.shadowColor = "rgba(0,0,0,0.75)"; ctx.shadowBlur = 28 * dpr;
        ctx.lineWidth = 14 * dpr; ctx.strokeStyle = "rgba(0,0,0,0.55)";
        ctx.beginPath(); tracePath(ctx, pts); ctx.stroke();
        ctx.restore();
        // Torn fibre edge: the lighter core of the paper shows where it ripped.
        ctx.save();
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(226,170,168,0.55)"; ctx.lineWidth = 2.2 * dpr;
        ctx.beginPath(); tracePath(ctx, pts); ctx.stroke();
        ctx.strokeStyle = "rgba(255,225,215,0.25)"; ctx.lineWidth = 0.9 * dpr;
        ctx.beginPath();
        const N = pts.length;
        for (let i = 0; i < N; i += 3) {
            const a = pts[i], b = pts[(i + 2) % N];
            ctx.moveTo(a[0] + 1.2 * dpr, a[1] + 1.2 * dpr); ctx.lineTo(b[0] + 1.2 * dpr, b[1] + 1.2 * dpr);
        }
        ctx.stroke();
        ctx.restore();
    }

    // Torn pieces folding back outward; the back of the paper is lighter and catches the light.
    function drawFlaps(pts, p) {
        const N = pts.length;
        const { unit } = geom();
        for (const f of flaps) {
            const fold = Math.max(0, Math.min(1, (p - 0.08 - f.delay * 0.4) / 0.55));
            if (fold <= 0) continue;
            const e = 1 - Math.pow(1 - fold, 3);
            const i0 = Math.floor((f.c - f.span) * N + N) % N, i1 = Math.floor((f.c + f.span) * N) % N;
            const im = Math.floor(f.c * N) % N;
            const a = pts[i0], b = pts[i1], m = pts[im];
            const { cx, cy } = geom();
            let nx = m[0] - cx, ny = m[1] - cy; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
            // Tip travels from inside the hole (where the paper was) to outside (folded back).
            const len = f.len * unit * 16 * Math.min(1.2, 0.6 + p * 0.6);
            const angle = Math.PI * (1 - e) * 0.85;
            const reach = Math.cos(angle) * len;
            const lift = Math.sin(angle) * len * 0.35;
            const tx = m[0] + nx * reach - ny * f.twist * len * 0.4;
            const ty = m[1] + ny * reach + nx * f.twist * len * 0.4 - lift * 0.15;
            const cx1 = (a[0] + tx) / 2 + nx * lift, cy1 = (a[1] + ty) / 2 + ny * lift;
            const cx2 = (b[0] + tx) / 2 + nx * lift, cy2 = (b[1] + ty) / 2 + ny * lift;

            ctx.save();
            ctx.shadowColor = "rgba(20,0,0,0.55)"; ctx.shadowBlur = 16 * dpr; ctx.shadowOffsetX = nx * 6 * dpr; ctx.shadowOffsetY = 8 * dpr;
            const back = ctx.createLinearGradient(m[0], m[1], tx, ty);
            back.addColorStop(0, "#8C2633");
            back.addColorStop(0.55, "#A65B60");
            back.addColorStop(1, "#7A1520");
            ctx.fillStyle = back;
            ctx.beginPath();
            ctx.moveTo(a[0], a[1]);
            ctx.quadraticCurveTo(cx1, cy1, tx, ty);
            ctx.quadraticCurveTo(cx2, cy2, b[0], b[1]);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            // Crease along the fold line and a ragged highlight on the flap edge.
            ctx.save();
            ctx.strokeStyle = "rgba(40,0,0,0.45)"; ctx.lineWidth = 1.4 * dpr;
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
            ctx.strokeStyle = "rgba(255,215,205,0.35)"; ctx.lineWidth = 1 * dpr;
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(cx1, cy1, tx, ty); ctx.stroke();
            ctx.restore();
        }
    }

    function drawVignette() {
        const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
        v.addColorStop(0, "rgba(0,0,0,0)");
        v.addColorStop(1, "rgba(15,0,0,0.42)");
        ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    }

    function frame(p, opts) {
        opts = opts || {};
        lastP = p;
        const textAlpha = Math.max(0, Math.min(1, (p - 0.18) / 0.4));
        drawReveal(p, opts.textScale || 1, opts.textAlpha != null ? opts.textAlpha : textAlpha);
        if (p > 0.004) {
            const pts = holePoints(p);
            drawPaperWithHole(pts);
            drawFlaps(pts, p);
        } else {
            drawPaperWithHole(null);
        }
        if (opts.cover > 0) { // fresh sheet sliding back over during the loop reset
            ctx.save(); ctx.globalAlpha = opts.cover; ctx.drawImage(paper, 0, 0); ctx.restore();
        }
        drawVignette();
    }

    /* ---------- timeline ---------- */
    const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    function loopProgress(ms) {
        let t = ms % LOOP_TOTAL;
        if (t < LOOP.still) return { p: 0 };
        t -= LOOP.still;
        if (t < LOOP.open) {
            const u = t / LOOP.open;
            // Tearing happens in small pulls rather than one smooth slide.
            const pulls = u + Math.sin(u * Math.PI * 8) * 0.025 * (1 - u);
            return { p: OPEN_TO * easeInOut(Math.max(0, Math.min(1, pulls))) };
        }
        t -= LOOP.open;
        if (t < LOOP.hold) return { p: OPEN_TO + Math.sin(t / LOOP.hold * Math.PI) * 0.012 };
        t -= LOOP.hold;
        const u = t / LOOP.reset;
        return { p: OPEN_TO, cover: easeInOut(u) };
    }

    let loopIndex = -1;
    function tick(now) {
        raf = 0;
        if (mode === "loop") {
            const elapsed = now - loopStart;
            const idx = Math.floor(elapsed / LOOP_TOTAL);
            if (idx !== loopIndex) { loopIndex = idx; seed = idx + 1; buildTear(); }
            const s = loopProgress(elapsed);
            frame(s.p, { cover: s.cover || 0 });
        } else if (mode === "finish") {
            const t = (now - finishStart);
            const grow = Math.min(1, t / 1300);
            const e = 1 - Math.pow(1 - grow, 3);
            const p = finishFrom + (1.45 - finishFrom) * e;
            frame(p, { textScale: 1 + 0.12 * e, textAlpha: Math.min(1, 0.6 + e) });
            if (t > 1300 + 900 && finishResolve) { const r = finishResolve; finishResolve = null; mode = "done"; r(); return; }
        } else if (mode === "static") {
            frame(0.92);
            return;
        } else return;
        raf = requestAnimationFrame(tick);
    }

    function resize() {
        const rect = stage.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(rect.width * dpr)), h = Math.max(1, Math.round(rect.height * dpr));
        if (w === W && h === H && paper) return;
        W = canvas.width = w; H = canvas.height = h;
        buildPaper();
        if (!edge) buildTear();
        if (!raf) raf = requestAnimationFrame(tick);
    }

    function start() {
        try {
            buildTear();
            resize();
            window.addEventListener("resize", () => { clearTimeout(start.t); start.t = setTimeout(resize, 150); });
            if (!raf) raf = requestAnimationFrame(tick);
        } catch (err) {
            stage.classList.add("is-fallback");
        }
    }

    window.LammaReveal = {
        /** Plays the full reveal after a successful login; resolves when it is time to leave. */
        finish() {
            if (stage.classList.contains("is-fallback") || reduce || document.hidden) return new Promise(r => setTimeout(r, reduce ? 400 : 250));
            return new Promise(resolve => {
                finishResolve = resolve;
                finishFrom = lastP; finishStart = performance.now(); mode = "finish";
                if (!raf) raf = requestAnimationFrame(tick);
                setTimeout(() => { if (finishResolve) { finishResolve = null; mode = "done"; resolve(); } }, 3200); // never hang the redirect
            });
        },
        stop() { mode = "done"; if (raf) cancelAnimationFrame(raf); raf = 0; },
        /** Testing aid: draw one loop moment (ms) without waiting for animation frames. */
        renderAt(ms) { if (!paper) return; const idx = Math.floor(ms / LOOP_TOTAL); seed = idx + 1; buildTear(); const s = loopProgress(ms); frame(s.p, { cover: s.cover || 0 }); }
    };

    // Wait briefly for the script font so the name is drawn in calligraphy, but never block.
    const fontReady = document.fonts && document.fonts.load
        ? Promise.race([Promise.all([document.fonts.load('100px "Edwardian Script ITC"'), document.fonts.load('100px "Great Vibes"')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {})
        : Promise.resolve();
    fontReady.then(start);
})();
