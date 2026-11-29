const $ = (s, r = document) => r.querySelector(s);
const esc = t => t.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const fmt = t => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>");
const DV = "https://cdn.jsdelivr.net/gh/devicons/devicon@2.16.0/icons/";
const SI = "https://cdn.jsdelivr.net/npm/simple-icons@11.14.0/icons/";

["gh", "gh2"].forEach(i => $("#" + i).href = SITE.github);
["li", "li2"].forEach(i => $("#" + i).href = SITE.linkedin);

// Official logo with fallback chain, then a letter badge if all fail
function logo(t, cls) {
  const urls = [];
  if (t.dev) urls.push(t.dev.includes(".svg") ? DV + t.dev : `${DV}${t.dev}/${t.dev}-original.svg`);
  if (t.si) urls.push(`${SI}${t.si}.svg`);
  const img = new Image(); let k = 0;
  img.className = cls; img.alt = t.name + " logo"; img.loading = "lazy";
  img.onerror = () => {
    if (++k < urls.length) return (img.src = urls[k]);
    const b = document.createElement("span");
    b.className = cls + " badge"; b.textContent = t.name[0]; img.replaceWith(b);
  };
  img.src = urls[0];
  return img;
}

let score = 0;
const nav = $("#nav"), root = $("#tools");

TOOLS.forEach((t, n) => {
  const chip = document.createElement("a");
  chip.href = "#" + t.id; chip.className = "chip";
  chip.append(logo(t, "chip-logo"), t.name); nav.append(chip);

  const s = document.createElement("section");
  s.id = t.id; s.className = "tool card";
  s.innerHTML = `
    <div class="thead"><span class="lg"></span><div><div class="num">TOOL ${String(n + 1).padStart(2, "0")} / ${TOOLS.length}</div><h2>${t.name}</h2><div class="tag">${esc(t.tag)}</div></div></div>
    <h3>Why it matters in production</h3><p class="why">${esc(t.why)}</p>
    <h3>See it in action (animated example)</h3>
    <div class="demo">
      <div class="term" title="Click to replay"><div class="dots"><i></i><i></i><i></i></div><pre><span class="cmd"></span><span class="out"></span></pre></div>
      <div class="flow">${t.flow.map(f => `<div class="node">${esc(f)}</div>`).join('<div class="arrow">▼</div>')}</div>
    </div>
    <h3>Production outage interview question</h3>
    <div class="outage"><p><b>Q.</b> ${fmt(t.q)}</p></div>
    <ol class="steps">${t.steps.map(x => `<li><span>${fmt(x)}</span></li>`).join("")}</ol>
    <h3>Quick quiz</h3>
    <div class="quiz"><p>${fmt(t.quiz.q)}</p><div class="opts"></div><div class="fb"></div></div>`;
  $(".lg", s).replaceWith(logo(t, "logo"));
  root.append(s);

  // Quiz
  const opts = $(".opts", s), fb = $(".fb", s);
  t.quiz.o.forEach((o, i) => {
    const b = document.createElement("button"); b.textContent = o;
    b.onclick = () => {
      [...opts.children].forEach(x => x.disabled = true);
      opts.children[t.quiz.a].classList.add("ok");
      if (i === t.quiz.a) { $("#score").textContent = ++score; fb.innerHTML = "✅ Correct! " + fmt(t.quiz.w); }
      else { b.classList.add("bad"); fb.innerHTML = "❌ Not quite. " + fmt(t.quiz.w); }
    };
    opts.append(b);
  });

  // Typing terminal
  const term = $(".term", s), cmd = $(".cmd", s), out = $(".out", s);
  let busy = false;
  const run = () => {
    if (busy) return; busy = true; cmd.textContent = ""; out.textContent = "";
    const full = "$ " + t.cmd; let i = 0;
    const iv = setInterval(() => {
      cmd.textContent = full.slice(0, ++i);
      if (i >= full.length) { clearInterval(iv); setTimeout(() => { out.textContent = "\n" + t.out; busy = false; }, 400); }
    }, 45);
  };
  term.onclick = run; s._run = run;
});

// Start typing when a tool scrolls into view
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target._run(); io.unobserve(e.target); }
}), { threshold: 0.25 });
document.querySelectorAll(".tool").forEach(s => io.observe(s));

// Animated flow: highlight one step at a time
let tick = 0;
setInterval(() => {
  tick++;
  document.querySelectorAll(".flow").forEach(f =>
    [...f.querySelectorAll(".node")].forEach((n, i, a) => n.classList.toggle("on", i === tick % a.length)));
}, 900);
