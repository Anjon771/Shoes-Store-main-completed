// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Cards turn over two at a time, a wrong pair turns back, a right pair stays and hops
  const cd = [...document.querySelectorAll(".cd")], TU = [[0, 1, 0], [0, 5, 1], [3, 10, 1], [2, 7, 1], [8, 1, 1], [9, 4, 1], [11, 6, 1]];
  function scene(p) {
    const k = part(p, 0.03, 0.93) * TU.length, op = cd.map(() => 0), hop = cd.map(() => 0);
    TU.forEach(([a, b, ok], i) => { const t = k - i; if (t <= 0) return; const back = ok ? 0 : part(t, 0.78, 0.98); op[a] = Math.max(op[a], part(t, 0.02, 0.26) - back); op[b] = Math.max(op[b], part(t, 0.28, 0.52) - back); if (ok) hop[a] = hop[b] = Math.sin(part(t, 0.6, 0.95) * Math.PI); });
    cd.forEach((c, i) => { const x = Math.cos(op[i] * Math.PI); c.setAttribute("transform", `translate(0 ${-hop[i] * 16}) rotate(${hop[i] * (i % 2 ? 5 : -5)}) scale(${Math.max(0.03, Math.abs(x))} 1)`); c.firstChild.style.display = op[i] > 0.5 ? "none" : ""; c.lastChild.style.display = op[i] > 0.5 ? "" : "none"; });
  }
  const AT = [0, 0.26, 0.55, 0.86]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
