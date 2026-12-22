/* =====================================================
   script.js - Portofolio Muhammad Faruuq
   Bagian paling atas (FOTO, POS, TUGAS) adalah data yang
   bisa kamu ubah. Sisanya adalah kode yang menjalankan halaman.
   ===================================================== */

/* Terapkan tema tersimpan sedini mungkin supaya halaman tidak berkedip */
try {
  var savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light" || savedTheme === "dark") document.documentElement.setAttribute("data-theme", savedTheme);
} catch (e) {}

/* ====== BAGIAN YANG BISA KAMU UBAH ====== */

// Foto galeri. Isi "src" dengan nama file fotomu (mis. "img/kegiatan1.jpg") atau biarkan kosong.
// Foto kosong bisa diisi langsung di halaman lewat tombol "Ganti" (hanya tersimpan sementara di browser).
var FOTO = [
  { src: "img/bedak.jpg", cap: "kena bedak" },
  { src: "img/smp 03.jpg", cap: "😎😎" },
  { src: "img/piala.jpg", cap: "champhions" },
  { src: "img/piala 03.jpeg", cap: "champhions" },
  { src: "img/sunset.jpg", cap: "sunset pantai" },
  { src: "img/futsal.jpg", cap: "futsal HSI" },
  { src: "img/susur kli.jpg", cap: "susur sungai" },
  { src: "img/ulth.jpg", cap: "" },
  { src: "img/wong 3.jpg", cap: "dolan" },
  { src: "img/angkatan.jpg", cap: "IV generation" }
];
// Posisi awal tiap foto: [kiri, atas, kemiringan]. Kiri dan atas bernilai 0 sampai 1 (dari lebar/tinggi papan), kemiringan dalam derajat.
// Urutannya sama dengan FOTO di atas. Menambah foto berarti menambah satu baris di FOTO dan satu posisi di sini.
var POS = [
  [0.02,0.04,-7],[0.22,0.10,5],[0.42,0.03,-4],[0.62,0.12,7],[0.82,0.05,-5],
  [0.06,0.58,4],[0.26,0.52,-6],[0.46,0.60,3],[0.66,0.54,-3],[0.86,0.62,6]
];

// Daftar tugas (bagian Karya) tidak ada di sini. Ubah langsung di index.html, cari: <section ... id="karya">

/* ====== KODE ====== */
document.addEventListener("DOMContentLoaded", function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* Wireframe 3D yang berputar mengikuti kursor */
  (function () {
    /*GEO_START*/
    function buildGeo() {
      var t = (1 + Math.sqrt(5)) / 2;
      var base = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
      var faces = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
      function norm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
      function edgesOf(fs) {
        var seen = {}, out = [];
        fs.forEach(function (f) {
          for (var k = 0; k < 3; k++) {
            var a = f[k], b = f[(k + 1) % 3], key = a < b ? a + "-" + b : b + "-" + a;
            if (!seen[key]) { seen[key] = 1; out.push([a, b]); }
          }
        });
        return out;
      }
      var inner = { v: base.map(norm), e: edgesOf(faces) };
      var verts = base.map(norm), cache = {}, fs = [];
      function mid(a, b) {
        var key = a < b ? a + "-" + b : b + "-" + a;
        if (cache[key] !== undefined) return cache[key];
        verts.push(norm([(verts[a][0] + verts[b][0]) / 2, (verts[a][1] + verts[b][1]) / 2, (verts[a][2] + verts[b][2]) / 2]));
        cache[key] = verts.length - 1;
        return cache[key];
      }
      faces.forEach(function (f) {
        var a = f[0], b = f[1], c = f[2], ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
        fs.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
      });
      return { outer: { v: verts, e: edgesOf(fs) }, inner: inner };
    }
    /*GEO_END*/

    var cv = document.getElementById("wire");
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d"), G = buildGeo(), dpr = 1, S = 0;
    function readColor() { return (getComputedStyle(document.documentElement).getPropertyValue("--accent") || "").trim() || "#3b9eff"; }
    var color = readColor();
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var spin = 0.6, ex = 0, ey = 0, tx = 0, ty = 0, vis = true;

    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      S = cv.clientWidth || 300;
      cv.width = Math.round(S * dpr); cv.height = Math.round(S * dpr);
    }
    function rot(v, ax, ay) {
      var cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      var x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy, y = v[1];
      return [x, y * cx - z * sx, y * sx + z * cx];
    }
    function draw(shape, radius, ax, ay, lw, aMul) {
      var P = shape.v.map(function (v) {
        var r = rot(v, ax, ay), k = 1 / (1 - r[2] * 0.2);
        return [S / 2 + r[0] * radius * k, S / 2 + r[1] * radius * k, r[2]];
      });
      ctx.lineWidth = lw * dpr;
      shape.e.forEach(function (e) {
        var a = P[e[0]], b = P[e[1]], z = (a[2] + b[2]) / 2;
        ctx.globalAlpha = Math.min(1, aMul * (0.12 + 0.5 * (z + 1) / 2));
        ctx.beginPath(); ctx.moveTo(a[0] * dpr, a[1] * dpr); ctx.lineTo(b[0] * dpr, b[1] * dpr); ctx.stroke();
      });
      P.forEach(function (p) {
        ctx.globalAlpha = Math.min(1, aMul * (0.25 + 0.65 * (p[2] + 1) / 2));
        ctx.beginPath(); ctx.arc(p[0] * dpr, p[1] * dpr, (1.2 + (p[2] + 1) * 0.7) * dpr, 0, 6.2832); ctx.fill();
      });
    }
    function frame() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.strokeStyle = color; ctx.fillStyle = color;
      var ax = 0.45 + ex, ay = spin + ey;
      draw(G.outer, S * 0.46, ax, ay, 1, 1);
      draw(G.inner, S * 0.24, -ax * 1.3, -ay * 1.6, 1.2, 1.4);
      ctx.globalAlpha = 1;
    }
    function loop() {
      if (vis) { spin += 0.004; ex += (tx - ex) * 0.06; ey += (ty - ey) * 0.06; frame(); }
      requestAnimationFrame(loop);
    }
    window.addEventListener("pointermove", function (e) {
      tx = (e.clientY / window.innerHeight - 0.5) * 1.6;
      ty = (e.clientX / window.innerWidth - 0.5) * 2.4;
      if (reduce) { ex = tx; ey = ty; frame(); }
    }, { passive: true });
    window.addEventListener("resize", function () { size(); frame(); });
    window.addEventListener("themechange", function () { color = readColor(); frame(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(document.getElementById("home"));
    }
    size(); frame();
    if (!reduce) loop();
  })();

  /* Nama mengetik berulang: ketik, tahan beberapa detik, hapus, ketik lagi */
  (function () {
    var live = document.getElementById("typed");
    if (!live) return;
    var pre = "Halo, saya ", full = pre + "Muhammad Faruuq";
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var n = 0, dir = 1, timer = 0, vis = false;
    function render(k) {
      live.textContent = full.slice(0, Math.min(k, pre.length));
      if (k > pre.length) { var em = document.createElement("em"); em.textContent = full.slice(pre.length, k); live.appendChild(em); }
    }
    if (reduce || !("IntersectionObserver" in window)) { render(full.length); return; }
    function tick() {
      timer = 0;
      if (!vis) return;
      var delay;
      if (dir === 1) {
        n++; render(n); delay = 85;
        if (n >= full.length) { dir = -1; delay = 3000; }
      } else {
        n--; render(n); delay = 38;
        if (n <= 0) { dir = 1; delay = 650; }
      }
      timer = setTimeout(tick, delay);
    }
    render(0);
    new IntersectionObserver(function (en) {
      vis = en[0].isIntersecting;
      if (vis && !timer) timer = setTimeout(tick, 350);
      if (!vis && timer) { clearTimeout(timer); timer = 0; }
    }, { threshold: 0.3 }).observe(live.parentNode);
  })();

  /* Foto profil miring mengikuti kursor */
  (function () {
    var zone = document.getElementById("tiltzone"), el = document.getElementById("portrait");
    if (!zone || !el) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    function move(e) {
      var r = zone.getBoundingClientRect();
      var px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      var py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      el.style.setProperty("--ry", ((px - 0.5) * 20) + "deg");
      el.style.setProperty("--rx", (-(py - 0.5) * 20) + "deg");
      el.style.setProperty("--sc", "1.05");
      el.style.setProperty("--gx", (px * 100) + "%");
      el.style.setProperty("--gy", (py * 100) + "%");
      el.classList.add("tilt");
    }
    function reset() {
      el.classList.remove("tilt");
      el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); el.style.setProperty("--sc", "1");
    }
    zone.addEventListener("pointermove", move);
    zone.addEventListener("pointerleave", reset);
    zone.addEventListener("pointercancel", reset);
    zone.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") reset(); });
  })();

  /* Tab aktif saat scroll */
  (function () {
    var links = $$(".tabs a");
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var ids = Object.keys(map);
    function update() {
      var y = window.scrollY + 120, cur = ids[0];
      ids.forEach(function (id) { var el = document.getElementById(id); if (el && el.offsetTop <= y) cur = id; });
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) cur = ids[ids.length - 1];
      links.forEach(function (a) { a.classList.toggle("on", a === map[cur]); });
      var on = map[cur]; if (on && on.scrollIntoView) { var t = $(".tabs"); var l = on.offsetLeft - t.clientWidth / 2 + on.clientWidth / 2; t.scrollTo({ left: l }); }
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
  })();

  /* Galeri gerak menyamping muter terus + klik foto jadi besar */
  (function () {
    var wrap = $("#gallery-wrap");
    if (!wrap || typeof FOTO === "undefined") return;

    var photos = FOTO.filter(function (f) { return f && f.src; });
    if (!photos.length) return;

    var marquee = document.createElement("div");
    marquee.className = "marquee";

    var track = document.createElement("div");
    track.className = "marquee-track";

    function buildSlide(item, isClone) {
      var fig = document.createElement("figure");
      fig.className = "slide-card";
      if (isClone) fig.setAttribute("aria-hidden", "true");

      var img = document.createElement("img");
      img.src = item.src;
      img.alt = isClone ? "" : (item.cap || "Foto galeri");
      img.setAttribute("data-cap", item.cap || "");
      img.loading = "lazy";

      fig.appendChild(img);

      if (item.cap) {
        var cap = document.createElement("figcaption");
        cap.className = "slide-cap";
        cap.textContent = item.cap;
        fig.appendChild(cap);
      }

      return fig;
    }

    photos.forEach(function (item) {
      track.appendChild(buildSlide(item, false));
    });
    photos.forEach(function (item) {
      track.appendChild(buildSlide(item, true));
    });

    marquee.appendChild(track);
    wrap.appendChild(marquee);

    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="Tutup">&times;</button>' +
      '<img src="" alt="">' +
      '<p class="lightbox-caption"></p>';
    document.body.appendChild(box);

    var boxImg = $("img", box);
    var boxCap = $(".lightbox-caption", box);
    var closeBtn = $(".lightbox-close", box);

    var setWidth = 0;
    var pos = 0;
    var paused = false;
    var speed = 0.7;

    function measureSet() {
      var cards = track.children;
      if (!cards.length || cards.length < photos.length * 2) return;
      setWidth = cards[photos.length].offsetLeft - cards[0].offsetLeft;
      if (setWidth <= 0) {
        setWidth = track.scrollWidth / 2;
      }
    }

    function step() {
      if (!paused && setWidth > 0) {
        pos += speed;
        if (pos >= setWidth) {
          pos -= setWidth;
        }
        track.style.transform = "translateX(" + (-pos) + "px)";
      }
      requestAnimationFrame(step);
    }

    function openLightbox(imgEl) {
      boxImg.src = imgEl.currentSrc || imgEl.src;
      boxImg.alt = imgEl.getAttribute("data-cap") || "Foto galeri";
      boxCap.textContent = imgEl.getAttribute("data-cap") || "";
      box.classList.add("open");
      paused = true;
    }

    function closeLightbox() {
      box.classList.remove("open");
      boxImg.src = "";
      paused = false;
    }

    window.addEventListener("load", measureSet);
    window.addEventListener("resize", measureSet);
    setTimeout(measureSet, 100);

    marquee.addEventListener("pointerenter", function () {
      paused = true;
    });
    marquee.addEventListener("pointerleave", function () {
      if (!box.classList.contains("open")) paused = false;
    });

    marquee.addEventListener("click", function (e) {
      var img = e.target.closest("img");
      if (!img) return;
      openLightbox(img);
    });

    closeBtn.addEventListener("click", closeLightbox);
    box.addEventListener("click", function (e) {
      if (e.target === box) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && box.classList.contains("open")) closeLightbox();
    });

    requestAnimationFrame(step);
  })();

  /* Kartu tugas -> daftar rincian -> isi tugas (semuanya dibaca langsung dari index.html) */
  (function () {
    var box = $("#works"), dlg = $("#detail"), cur = null;
    var KOSONG = "Dokumentasi tugas ini sedang disiapkan.";

    $$(".work", box).forEach(function (c) {
      c.setAttribute("tabindex", "0");
      c.setAttribute("role", "button");
      c.setAttribute("aria-label", "Buka rincian " + $("h3", c).textContent);
    });

    // Membaca satu kotak tugas dari HTML-nya
    function baca(card) {
      var items = $$(".rincian > li", card).map(function (li) {
        var b = $("b", li), p = $("p", li);
        return {
          judul: b ? b.textContent : "", desc: p ? p.textContent.trim() : "",
          link: (li.getAttribute("data-link") || "").trim(), img: (li.getAttribute("data-img") || "").trim()
        };
      });
      return {
        tag: $(".tag", card).textContent, judul: $("h3", card).textContent,
        desc: $(".info p", card).textContent.trim(), link: (card.getAttribute("data-link") || "").trim(),
        thumb: $(".thumb", card).innerHTML, items: items
      };
    }
    function linkBtn(url) { return url ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(url) + '">Buka tugas</a>' : ""; }
    // Satu tombol "Kembali" di paling bawah: dari isi tugas kembali ke daftar, dari daftar kembali ke halaman.
    function kembali(act) { return '<button class="btn ghost" type="button" id="dkembali" data-act="' + act + '">Kembali</button>'; }

    function showTask(card) {
      cur = card;
      var t = baca(card);
      $("#dimg").innerHTML = t.thumb;
      $("#dtag").textContent = t.tag; $("#dt").textContent = t.judul; $("#dd").textContent = t.desc;
      var list = $("#dlist");
      list.innerHTML = t.items.map(function (it, k) {
        return '<button type="button" class="dl-item" data-k="' + k + '" style="--d:' + k + '"><span><b>' + esc(it.judul) + '</b>' +
          (it.desc ? '<small>' + esc(it.desc) + '</small>' : '') + '</span><i aria-hidden="true">&rsaquo;</i></button>';
      }).join("");
      list.hidden = !t.items.length;
      $("#dact").innerHTML = linkBtn(t.link) + kembali("close");
      dlg.scrollTop = 0;
    }
    function showItem(card, k) {
      var t = baca(card), it = t.items[k];
      $("#dimg").innerHTML = it.img ? '<img src="' + esc(it.img) + '" alt="">' : t.thumb;
      $("#dtag").textContent = t.judul; $("#dt").textContent = it.judul; $("#dd").textContent = it.desc || KOSONG;
      $("#dlist").hidden = true; $("#dlist").innerHTML = "";
      $("#dact").innerHTML = linkBtn(it.link) + kembali("back");
      dlg.scrollTop = 0;
    }
    function openTask(card) {
      showTask(card);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    }

    box.addEventListener("click", function (e) { var c = e.target.closest(".work"); if (c) openTask(c); });
    box.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var c = e.target.closest(".work"); if (!c) return;
      e.preventDefault(); openTask(c);
    });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) { dlg.close(); return; }
      var kb = e.target.closest("#dkembali");
      if (kb) { if (kb.dataset.act === "back") showTask(cur); else dlg.close(); return; }
      var it = e.target.closest(".dl-item");
      if (it) {
        var t = baca(cur);
        var itemData = t.items[+it.dataset.k];
        if (itemData && itemData.link) {
          window.open(itemData.link, "_blank", "noopener,noreferrer");
          return;
        }
        showItem(cur, +it.dataset.k);
      }
    });
  })();

  /* Salin kontak */
  (function () {
    var toast = $("#toast"), tm;
    function say(m) { toast.textContent = m; toast.classList.add("show"); clearTimeout(tm); tm = setTimeout(function () { toast.classList.remove("show"); }, 1800); }
    $$("[data-copy]").forEach(function (b) {
      b.addEventListener("click", function () {
        var txt = b.getAttribute("data-copy"), row = b.closest(".c-item").querySelector("b");
        function fallback() {
          var r = document.createRange(); r.selectNodeContents(row);
          var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
          say("Teks terpilih, tekan salin");
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { say("Tersalin"); }, fallback);
        } else fallback();
      });
    });
  })();

  /* Tombol tema gelap / terang */
  (function () {
    var root = document.documentElement, btn = $("#theme");
    var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
    function current() {
      var a = root.getAttribute("data-theme");
      if (a === "light" || a === "dark") return a;
      return mq && mq.matches ? "light" : "dark";
    }
    function sync() {
      var dark = current() === "dark";
      btn.setAttribute("aria-label", dark ? "Ganti ke tema terang" : "Ganti ke tema gelap");
      btn.setAttribute("aria-pressed", dark ? "false" : "true");
    }
    btn.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      sync();
      window.dispatchEvent(new Event("themechange"));
    });
    if (mq && mq.addEventListener) mq.addEventListener("change", function () { sync(); window.dispatchEvent(new Event("themechange")); });
    sync();
  })();

  /* Bagian-bagian halaman muncul bertahap saat di-scroll (dan muncul lagi tiap kembali terlihat) */
  (function () {
    function mark(sel, o) {
      $$(sel).forEach(function (e, i) {
        e.classList.add("pop");
        e.style.setProperty("--d", o.stagger ? Math.min(i, 5) : (o.d || 0));
        if (o.from) e.setAttribute("data-from", o.from);
      });
    }
    mark(".about-grid > .tilt-zone", { from: "left" });
    mark(".about-grid > div:not(.tilt-zone)", { from: "right", d: 1 });
    mark(".sec-head", {});
    mark("#board", { d: 1 });
    mark(".board-tools", { d: 2 });
    mark(".skill", { stagger: true });
    mark(".work", { stagger: true });
    mark(".closing-grid > .contact", { from: "left" });
    mark(".closing-grid > .thanks", { from: "right", d: 1 });
    mark("footer .wrap", {});
    document.documentElement.classList.add("js");
    var els = $$(".pop");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { x.target.classList.toggle("in", x.isIntersecting); });
    }, { threshold: 0, rootMargin: "40px 0px 40% 0px" });
    els.forEach(function (e) { io.observe(e); });
  })();
});