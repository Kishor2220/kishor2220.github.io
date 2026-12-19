// Navigation and saved color preference
const $ = (s) => document.querySelector(s);
const root = document.documentElement;
function labelTheme() {
  $("#theme").ariaLabel = "Switch to " + (root.dataset.theme === "dark" ? "light" : "dark") + " mode";
}
labelTheme();
$("#theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.kyTheme = root.dataset.theme;
  } catch {}
  labelTheme();
  draw(phase);
};
function menu(open) {
  $("#nav").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", String(open));
}
$("#menu").onclick = () => menu(!$("#nav").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!e.target.closest("#menu")) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});

// Interactive demos use local sample data.
const dialog = $("#demo"),
  base = "https://github.com/Kishor2220/Kishor2220/blob/main/examples/";
let timer;
$("#close").onclick = () => dialog.close();
dialog.onclose = () => {
  clearInterval(timer);
  dialog.classList.remove("viewer");
};
dialog.onclick = (e) => {
  if (e.target === dialog) {
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      dialog.close();
  }
};
document.querySelectorAll("[data-demo]").forEach(
  (button) =>
    (button.onclick = () => {
      const demos = { return: returns, drive, pulse, verify };
      demos[button.dataset.demo]();
      dialog.showModal();
      dialog.scrollTop = 0;
    }),
);
// A duplicate item must never add a second return cost.
function returns() {
  $("#demoName").textContent = "ReturnIQ-360";
  $("#body").innerHTML =
    `<p>Follow a synthetic delivered item from input to report. This demo prevents repeat processing of the same item.</p>
  <div class="pipe"><span>CSV</span><span>PostgreSQL</span><span>Python</span><span>SQL views</span><span>Power BI</span></div>
  <div class="control"><label for="item">Order · item</label><select id="item"><option>1042 · 2</option><option>1043 · 1</option><option>1045 · 3</option></select><button class="btn primary" id="run">Simulate return</button><button class="more" id="reset">Reset</button></div>
  <div id="status" role="status">Choose an item, then run the pipeline. The preview shows estimated costs for the selected item.</div>
  <div class="report"><h3>Handling costs · <span id="total"></span></h3><small>Power BI preview recreated in the browser with simulated data. Refund excluded.</small>
  ${["Pickup", "Inspection", "Repair"].map((n) => '<div class="cost"><span>' + n + "</span><b></b><strong></strong></div>").join("")}
  <div id="running" style="margin-top:18px;font-weight:600"></div></div>
  <a class="more" href="${base}eligible.sql">View eligibility SQL ↗</a>`;
  const costs = [
      [15, 5, 10],
      [10, 5, 5],
      [18, 7, 25],
    ],
    processed = new Set();
  const item = $("#item"),
    run = $("#run"),
    status = $("#status"),
    steps = [...document.querySelectorAll(".pipe span")];
  let sum = 0;
  function preview() {
    const values = costs[item.selectedIndex];
    $("#total").textContent = "R$ " + values.reduce((s, n) => s + n, 0);
    document.querySelectorAll(".cost").forEach((row, i) => {
      row.querySelector("b").style.width = values[i] * 4 + "%";
      row.querySelector("strong").textContent = "R$ " + values[i];
    });
    $("#running").textContent = "Processed items: " + processed.size + "  ·  Total: R$ " + sum;
  }
  function clearSteps() {
    steps.forEach((step) => step.classList.remove("on"));
  }
  function ready() {
    clearInterval(timer);
    run.disabled = item.disabled = false;
    run.textContent = "Simulate return";
  }
  item.onchange = () => {
    clearSteps();
    preview();
    status.textContent = processed.has(item.value)
      ? "This item was already returned. Run again to test duplicate prevention."
      : "Ready to simulate this item.";
  };
  $("#reset").onclick = () => {
    ready();
    clearSteps();
    processed.clear();
    sum = 0;
    item.selectedIndex = 0;
    preview();
    status.textContent = "Simulation reset. All three sample items are available.";
  };
  run.onclick = () => {
    const duplicate = processed.has(item.value);
    const messages = [
      "Read the order and item IDs from the sample row.",
      duplicate
        ? "Duplicate skipped. This order and item pair already has a return."
        : "Validate delivery and check the order and item IDs against existing returns.",
      "Calculate pickup, inspection and repair costs.",
      "Save the case and sum the costs in a reporting view.",
      "Report updated for item " + item.value + ". Try the same item again to test duplicate prevention.",
    ];
    run.disabled = item.disabled = true;
    run.textContent = "Processing…";
    let i = 0;
    function step() {
      clearSteps();
      steps[i].classList.add("on");
      status.textContent = messages[i];
      if (i === 1 && duplicate) {
        ready();
        return;
      }
      if (i === 4) {
        processed.add(item.value);
        sum += costs[item.selectedIndex].reduce((s, n) => s + n, 0);
        preview();
        ready();
        return;
      }
      i++;
    }
    step();
    timer = setInterval(step, 600);
  };
  preview();
}
// Match frames within 50 ms on a shared synthetic clock.
function drive() {
  $("#demoName").textContent = "Drive Sentinel";
  $("#body").innerHTML =
    `<p>Move the event along a shared clock. Each camera supplies its nearest frame within 50 ms. The timestamps are synthetic and the cover image is illustrative.</p>
  <div class="control"><button class="btn primary" id="brake">Brake</button><button class="btn primary" id="clutch">Clutch</button><label><input type="checkbox" id="gap" checked> Cabin dropout</label></div>
  <div class="report"><label for="time">Pedal event · <strong id="ms"></strong></label>
  <input id="time" type="range" min="950" max="2050" value="1010">
  <div class="control" style="justify-content:space-between"><small>950 ms</small><small>2,050 ms</small></div><div id="matches" aria-live="polite"></div></div>
  <p id="note"></p><a class="more" href="${base}sync.py">View frame matching in Python ↗</a>`;
  const time = $("#time"),
    gap = $("#gap");
  function update() {
    const t = Number(time.value);
    $("#ms").textContent = t + " ms";
    let count = 0;
    $("#matches").innerHTML = ["Driver", "Cabin"]
      .map((camera, i) => {
        const frames = i ? [947, 981, 1015, 1048] : [967, 1001, 1034];
        if (!i || !gap.checked) {
          for (let j = 1; j <= 27; j++) frames.push(frames[frames.length - 1] + (j % 3 === 0 ? 34 : 33));
          frames.push(...(i ? [1974, 2008, 2041] : [1967, 2000, 2033]));
        }
        const frame = frames.reduce((a, b) => (Math.abs(a - t) <= Math.abs(b - t) ? a : b));
        const delta = frame - t,
          match = Math.abs(delta) <= 50;
        if (match) count++;
        return (
          '<div class="readout"><span>' +
          camera +
          " camera</span><strong>" +
          (match ? frame + " ms (" + (delta > 0 ? "+" : "") + delta + " ms)" : "No matching frame") +
          "</strong></div>"
        );
      })
      .join("");
    $("#note").textContent =
      count === 2
        ? "Both frames are available for review. Try the clutch event with cabin dropout enabled."
        : "The cabin frame is missing. Switch off cabin dropout to restore the stream.";
  }
  time.oninput = gap.onchange = update;
  $("#brake").onclick = () => {
    time.value = 1010;
    update();
  };
  $("#clutch").onclick = () => {
    time.value = 1995;
    update();
  };
  update();
}

function hackathon(name, project, stack, intro, content, note) {
  $("#demoName").textContent = name;
  $("#body").innerHTML = `
    <div class="tags">${stack.map((item) => "<span>" + item + "</span>").join("")}</div>
    <p>${intro}</p>
    ${content}
    <div class="demo-info">${note}</div>
    <a class="demo-source" href="https://github.com/Kishor2220/${project}">
      <svg class="i"><use href="#gh"/></svg> Private repository · access required ↗
    </a>`;
}

function pulse() {
  hackathon(
    "StackPulse",
    "stackpulse-avishkar26",
    ["AVISHKAR ’26", "Next.js", "Node.js", "Supabase"],
    "StackPulse checks websites and APIs, tracks response times and shares outages on a public status page. Try three failed checks in a row, then restore the service.",
    `<div class="report">
      <h3>Sample checkout API</h3>
      <div class="trail" aria-hidden="true"></div>
      <div id="outcome" role="status"></div>
      <div class="control">
        <button class="btn primary" id="fail">Fail check</button>
        <button class="btn" id="pass">Pass check</button>
        <button class="more" id="reset">Reset</button>
      </div></div>`,
    "This simulation uses sample HTTP responses. In the prototype, a background worker checks the endpoint and can email the owner when an incident opens or resolves.",
  );
  const history = [];
  let failures = 0;
  function draw(message) {
    $(".trail").innerHTML = history
      .map((code) => '<span class="' + (code === 200 ? "ok" : "fail") + '">' + code + "</span>")
      .join("");
    $("#outcome").textContent = message;
  }
  function reset() {
    history.splice(0, history.length, 200, 200, 200);
    failures = 0;
    draw("Operational. The last three checks returned HTTP 200.");
  }
  function check(code) {
    history.push(code);
    if (history.length > 7) history.shift();
    if (code === 200) {
      draw(
        failures >= 3
          ? "Incident resolved. The API returned HTTP 200."
          : "Operational. The failure count is back to zero.",
      );
      failures = 0;
    } else {
      failures++;
      draw(
        failures >= 3
          ? "Incident open. The public status page shows an outage after " +
              failures +
              " consecutive failures."
          : "HTTP 503 · " + failures + " of 3 consecutive failures. No incident yet.",
      );
    }
  }
  $("#fail").onclick = () => check(503);
  $("#pass").onclick = () => check(200);
  $("#reset").onclick = reset;
  reset();
}

function verify() {
  const fields = [
    ["Net weight", "Net wt. 250 g", "250 g"],
    ["Retail price", "MRP ₹180", "₹180"],
    ["Packing date", "Packed 04/2026", "04/2026"],
    ["Origin", "Origin India", "India"],
  ];
  hackathon(
    "SmartVerify",
    "Smartverify",
    ["React", "FastAPI", "PaddleOCR", "OpenCV"],
    "SmartVerify reads text from package photos and shows inspectors where each value came from. Choose a field to find it on this sample label.",
    `<div class="report">
      <div class="inspection">
        <div class="labelcard"><h3>Green Tea</h3>${fields.map((f) => "<div>" + f[1] + "</div>").join("")}</div>
        <div class="fieldlist" role="group" aria-label="Label fields">${fields.map((f) => "<button>" + f[0] + "</button>").join("")}</div>
      </div>
      <div id="evidence" role="status" style="margin-top:18px;font-weight:700"></div>
    </div>`,
    "This walkthrough uses prepared sample results. The prototype uses optical character recognition (OCR) and the position of text on a package to pair each field with its value.",
  );
  const buttons = Array.from(document.querySelectorAll(".fieldlist button"));
  const regions = document.querySelectorAll(".labelcard div");
  function select(i) {
    buttons.forEach((button, j) => {
      button.setAttribute("aria-pressed", String(j === i));
      regions[j].classList.toggle("selected", j === i);
    });
    $("#evidence").textContent = fields[i][0] + " · " + fields[i][2];
  }
  buttons.forEach((button, i) => (button.onclick = () => select(i)));
  select(0);
}

// Each credential is a normal file link even if scripts are blocked.
// The experience link reuses the same card, image and description.
const credentials = [...document.querySelectorAll(".credential")];
for (const link of document.querySelectorAll("[data-certificate]")) {
  const card = credentials.find((entry) => entry.querySelector("a").href === link.href);
  if (!card || !dialog.showModal) continue;
  link.setAttribute("aria-haspopup", "dialog");
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const image = card.querySelector("img").cloneNode();
    image.loading = "eager";
    const full = document.createElement("a");
    full.href = link.href;
    full.target = "_blank";
    full.rel = "noopener";
    full.className = "more";
    full.textContent = "Full size ↗︎";
    const download = document.createElement("a");
    download.href = link.href;
    download.download = "Kishor-Y-" + link.pathname.split("/").pop();
    download.className = "more";
    download.textContent = "Download ↓";
    const actions = document.createElement("div");
    actions.className = "row";
    actions.append(full, download);
    $("#demoName").textContent = card.querySelector("h3").textContent;
    $("#body").replaceChildren(image, actions);
    dialog.classList.add("viewer");
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}

// Each screenshot is independent of the local PostgreSQL instance.
// Only the navigation and hypothetical savings calculator run in the browser.
const reportViewer = $("#ri-viewer");
function enableReport() {
  const gallery = $("#ri-gallery"), open = $("#ri-open"), zoom = $("#ri-zoom");
  const select = $("#ri-select"), image = $("#ri-image"), viewport = $(".ri-viewport");
  const pages = [...select.options];
  const notes = [
    $("#ri-note").textContent,
    "401 requests were approved and 79 rejected. “Not as described” was the leading reason, with 171 of 480 requests.",
    "Reverse shipping cost R$180,375.38, nearly three times the refunds. After recovery, simulated net loss was R$217,169.",
    "The 401 refunded cases took 238.02 hours on average from request to refund. Of those items, 116 went back into stock.",
    "The screenshot shows a 0% reduction. Use the calculator below to explore savings on R$217,169 of simulated net loss.",
    "The report flags 1,627 items with no category and R$0.00 reconciliation. The historical sales item keys are unique; simulated cases include legacy repeated items across runs.",
  ];
  const rate = $("#ri-rate"), currency = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function estimate() {
    const saved = 217169 * rate.valueAsNumber / 100;
    $("#ri-result").textContent = rate.value + "% · Save R$" + currency.format(saved) +
      " · Remaining loss R$" + currency.format(217169 - saved);
  }
  rate.oninput = estimate;
  estimate();

  // Hit areas align with the six sidebar entries on the original 1327 × 746 pages.
  // The native selector provides the same navigation on small screens and keyboards.
  const menu = document.createElement("div");
  menu.className = "ri-menu";
  pages.forEach((option, i) => {
    const entry = document.createElement("button");
    entry.tabIndex = -1;
    entry.setAttribute("aria-label", "Show " + option.text);
    entry.onclick = () => show(i);
    menu.append(entry);
  });
  image.after(menu);
  function magnify(on) {
    viewport.classList.toggle("zoomed", on);
    zoom.textContent = on ? "Fit page" : "Zoom in";
    zoom.setAttribute("aria-pressed", String(on));
    viewport.scrollTo(0, 0);
  }
  function show(index) {
    const i = (index + pages.length) % pages.length;
    select.selectedIndex = i;
    image.classList.remove("loaded");
    image.src = "returniq/" + pages[i].value + ".png";
    image.alt = "ReturnIQ-360 Power BI screenshot — " + pages[i].text;
    open.href = image.src;
    $("#ri-number").textContent = (i + 1) + " / " + pages.length;
    $("#ri-note").textContent = notes[i];
    $("#ri-model").hidden = pages[i].value !== "what-if";
    magnify(false);
  }
  image.onload = () => image.classList.add("loaded");
  $("#ri-prev").onclick = () => show(select.selectedIndex - 1);
  $("#ri-next").onclick = () => show(select.selectedIndex + 1);
  select.onchange = () => show(select.selectedIndex);
  gallery.addEventListener("keydown", (e) => {
    if (e.target.matches("input,select") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      show(select.selectedIndex + (e.key === "ArrowLeft" ? -1 : 1));
    }
  });
  if (!reportViewer.showModal) return;
  function expand() {
    $("#ri-home").style.minHeight = gallery.offsetHeight + "px";
    reportViewer.append(gallery);
    zoom.hidden = false;
    open.textContent = "Close ×";
    reportViewer.showModal();
    reportViewer.scrollTop = 0;
    open.focus({ preventScroll: true });
  }
  open.onclick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (reportViewer.open) reportViewer.close();
    else expand();
  };
  zoom.onclick = () => magnify(!viewport.classList.contains("zoomed"));
  image.onclick = () => reportViewer.open ? zoom.click() : expand();
  reportViewer.onclose = () => {
    magnify(false);
    $("#ri-home").append(gallery);
    $("#ri-home").style.minHeight = "";
    zoom.hidden = true;
    open.textContent = "Full screen";
    open.focus({ preventScroll: true });
  };
}
enableReport();

// Motion controls and progressive enhancement
const all = (s) => [...document.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const desktop = matchMedia("(min-width:800px) and (pointer:fine)");
const hero = $(".hero"),
  art = $(".art"),
  role = $("#role"),
  motion = $("#motion");
const roles = ["Data Science Student", "Data Engineering", "Analytics Projects"];
let paused = reduce.matches,
  heroVisible = true,
  roleIndex = 0,
  scrambleTimer;
let phase = 0,
  raf = 0,
  last = 0,
  lenis,
  scrollContext;
const pointer = { x: 0, y: 0, dx: 0, dy: 0 };
const title = $("h1 span");
title.replaceChildren(
  ...[...title.textContent].map((letter, index) => {
    const node = document.createElement(letter === "." ? "em" : "span");
    node.textContent = letter;
    node.style.setProperty("--i", index);
    return node;
  }),
);
const list = $(".belt ul").cloneNode(true);
list.setAttribute("aria-hidden", "true");
$(".belt").append(list);

function cycle() {
  clearTimeout(scrambleTimer);
  role.textContent = roles[roleIndex];
  if (paused || !heroVisible || document.hidden) return;
  scrambleTimer = setTimeout(() => {
    roleIndex = (roleIndex + 1) % roles.length;
    const target = roles[roleIndex];
    let revealed = 0;
    function tick() {
      role.textContent =
        target.slice(0, revealed) +
        target.slice(revealed, revealed + 3).replace(/\S/g, () => "01#$*/"[Math.floor(Math.random() * 6)]);
      revealed++;
      if (revealed > target.length) cycle();
      else scrambleTimer = setTimeout(tick, 32);
    }
    tick();
  }, 2900);
}

// Procedural point ribbons follow the portrait on both narrow and wide layouts.
const canvas = $("#flux"),
  ctx = canvas.getContext("2d");
let width,
  height,
  centerX,
  centerY,
  radius,
  paint,
  stars = [];
function resize() {
  const h = hero.getBoundingClientRect(),
    a = art.getBoundingClientRect();
  width = h.width;
  height = h.height;
  centerX = a.left - h.left + a.width / 2;
  centerY = a.top - h.top + a.height * 0.52;
  radius = a.width * 0.39;
  const dpi = Math.min(devicePixelRatio, desktop.matches ? 1.6 : 1.25);
  canvas.width = width * dpi;
  canvas.height = height * dpi;
  ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
  paint = ctx.createLinearGradient(centerX - radius * 2.4, 0, centerX + radius * 1.9, 0);
  ["#12dcff", "#5c9aff", "#8764ff", "#cb64ff", "#fd5bca"].forEach((c, i) => paint.addColorStop(i / 4, c));
  stars = Array.from({ length: desktop.matches ? 185 : 52 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
  ]);
  draw(phase);
}
function draw(t) {
  const light = root.dataset.theme === "light",
    compact = !desktop.matches;
  const px = pointer.dx,
    py = pointer.dy;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = paint;
  ctx.strokeStyle = paint;
  for (const [u, v, f] of stars) {
    const x = centerX + (u - 0.5) * radius * 5 + px * 20 * f,
      y = centerY + (v - 0.5) * radius * 2.74 + py * 20 * f;
    if (Math.hypot(x - centerX, y - centerY) < radius * 0.98) continue;
    ctx.globalAlpha = (0.26 + 0.2 * Math.sin(2 * t + 30 * f)) * (light ? 0.68 : 1);
    ctx.fillRect(x, y, f * 2 + 0.55, f * 2 + 0.55);
  }
  const rows = compact ? 16 : 32,
    steps = compact ? 110 : 205;
  // Each stream is a phase-shifted curve, rendered with points and a fine connecting filament.
  for (let i = 0; i < rows; i++) {
    const k = i / (rows - 1),
      offset = k - 0.5,
      anim = t * 0.58;
    const point = (u) => {
      const x = u * radius + centerX;
      const base =
        0.73 +
        0.26 * Math.sin(2.55 * u + 0.3 + Math.sin(anim + u) * 0.38) -
        0.89 * Math.exp(-Math.pow((u - 1.83) / 0.74, 2)) -
        0.24 * Math.exp(-Math.pow((u + 2.03) / 0.5, 2));
      const spread = offset * (0.18 + 0.53 * Math.pow(Math.sin(2 * u + 0.4 + anim * 0.23), 2));
      const y =
        centerY +
        radius *
          (base +
            spread +
            0.08 * Math.sin(u * 4 + anim + k * 2) +
            py * 0.14 * Math.cos(u * 2) +
            px * 0.065 * Math.sin(u * 3));
      return [x, y];
    };
    const start = compact ? -1.8 : -2.72;
    const fade = Math.sin(Math.PI * (k * 0.94 + 0.03));
    if (i % 2 === 0) {
      ctx.beginPath();
      for (let j = 0; j <= 70; j++) ctx.lineTo(...point(start + ((2.9 - start) * j) / 70));
      ctx.globalAlpha = 0.38 * fade;
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
    for (let j = 0; j < steps; j++) {
      const v = (j + ((t * 3 + i * 0.39) % 1)) / steps,
        u = start + (2.9 - start) * v;
      const [x, y] = point(u);
      if (x < 0 || x > width) continue;
      const glow = Math.pow(Math.max(0, Math.cos(6 * u - t * 2.3 - k * 2)), 7);
      const size = 1 + 0.68 * fade + glow * 1.25;
      ctx.globalAlpha = Math.min(1, v * 5) * (0.5 + 0.47 * glow) * fade * (light ? 0.8 : 1);
      ctx.fillRect(x, y, size, size);
    }
  }
  ctx.globalAlpha = 1;
}
function animate(time) {
  raf = 0;
  if (paused || !heroVisible || document.hidden) return;
  if (time - last > (desktop.matches ? 32 : 55)) {
    phase += Math.min(70, time - last) / 1000;
    last = time;
    pointer.dx += (pointer.x - pointer.dx) * 0.11;
    pointer.dy += (pointer.y - pointer.dy) * 0.11;
    draw(phase);
  }
  raf = requestAnimationFrame(animate);
}
function playback() {
  cycle();
  cancelAnimationFrame(raf);
  raf = 0;
  if (!paused && heroVisible && !document.hidden) raf = requestAnimationFrame(animate);
}
new ResizeObserver(resize).observe(hero);
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  playback();
}).observe(hero);
document.addEventListener("visibilitychange", playback);
hero.addEventListener("pointermove", (e) => {
  if (!desktop.matches || paused) return;
  pointer.x = (e.clientX / width) * 2 - 1;
  pointer.y = ((e.clientY - hero.getBoundingClientRect().top) / height) * 2 - 1;
});
hero.onpointerleave = () => {
  pointer.x = pointer.y = 0;
};

// Keep the native pointer for precision. The luminous follower trails behind.
const cursor = $("#cursor");
let trail,
  tx = 0,
  ty = 0,
  cx = 0,
  cy = 0;
function follow() {
  cx += (tx - cx) * 0.24;
  cy += (ty - cy) * 0.24;
  cursor.style.transform = "translate(" + cx + "px," + cy + "px)";
  trail = Math.hypot(tx - cx, ty - cy) > 0.25 ? requestAnimationFrame(follow) : 0;
}
document.addEventListener("pointermove", (e) => {
  if (!desktop.matches || paused) return;
  cursor.style.opacity = "1";
  cursor.classList.toggle("over", !!e.target.closest("button,a"));
  tx = e.clientX;
  ty = e.clientY;
  if (!trail) follow();
});
document.documentElement.onpointerleave = () => (cursor.style.opacity = "0");
for (const element of all(".grid article:not(#returniq),.links a,.resume")) {
  const card = element.matches("article");
  element.addEventListener("pointermove", (e) => {
    if (!desktop.matches || paused) return;
    const b = element.getBoundingClientRect(),
      x = e.clientX - b.left,
      y = e.clientY - b.top;
    if (card) {
      element.style.setProperty("--rx", (0.5 - y / b.height) * 5 + "deg");
      element.style.setProperty("--ry", (x / b.width - 0.5) * 5 + "deg");
      element.style.setProperty("--x", x + "px");
      element.style.setProperty("--y", y + "px");
    } else element.style.translate = (x - b.width / 2) * 0.15 + "px " + (y - b.height / 2) * 0.22 + "px";
  });
  element.onpointerleave = () => {
    element.style.translate = "";
    element.style.removeProperty("--rx");
    element.style.removeProperty("--ry");
  };
}
function progress() {
  const extent = root.scrollHeight - innerHeight;
  $("#progress").style.transform = "scaleX(" + Math.max(0, Math.min(1, scrollY / (extent || 1))) + ")";
}
window.addEventListener("scroll", progress, { passive: true });
window.addEventListener("resize", progress);
progress();

// Count only once, using the final value in the HTML as the fallback.
const entering = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entering.unobserve(entry.target);
      entry.target.classList.add("shown");
      if (paused) return;
      for (const el of entry.target.querySelectorAll("[data-count]")) {
        const text = el.textContent,
          n = parseFloat(text.replaceAll(",", "")),
          start = performance.now();
        const unit = text.endsWith("%") ? "%" : text.endsWith("ms") ? " ms" : "";
        function step(now) {
          const fraction = 1 - Math.pow(1 - Math.min(1, (now - start) / 1250), 3);
          if (paused || fraction >= 1) {
            el.textContent = text;
            return;
          }
          el.textContent =
            (unit === "%" ? (fraction * n).toFixed(2) : Math.round(fraction * n).toLocaleString("en-US")) +
            unit;
          requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      }
    }),
  { threshold: 0.1 },
);
all("article").forEach((a) => entering.observe(a));

// Load scroll effects off the critical path. Native scrolling and CSS sticky work independently.
function library(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/" + src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}
let extras;
function enhance() {
  scrollContext?.revert();
  scrollContext = null;
  lenis?.destroy();
  lenis = null;
  if (paused || !desktop.matches) return;
  if (!extras) {
    extras = Promise.allSettled([
      library("gsap@3.13.0/dist/gsap.min.js").then(() => library("gsap@3.13.0/dist/ScrollTrigger.min.js")),
      library("lenis@1.3.11/dist/lenis.min.js"),
    ]).then(enhance);
    return;
  }
  if (window.Lenis) {
    lenis = new Lenis({
      autoRaf: true,
      anchors: false,
      lerp: 0.14,
      prevent: () => dialog.open || reportViewer.open,
    });
  }
  if (!window.ScrollTrigger || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  scrollContext = gsap.context(() => {
    all(".grid article,.timeline,.heading,#contact .wrap").forEach((element) => {
      if (element.getBoundingClientRect().top < innerHeight * 0.94) return;
      gsap.from(element, {
        y: 30,
        opacity: 0.05,
        duration: 0.68,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: element, start: "top 96%", once: true },
      });
    });
    gsap.to(".orbit", {
      yPercent: 10,
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
    });
  });
}
function setMotion(stop) {
  paused = stop;
  root.toggleAttribute("data-paused", paused);
  motion.title = paused ? "Play animations" : "Pause animations";
  motion.setAttribute("aria-label", motion.title);
  motion.querySelector("path").setAttribute("d", paused ? "M7 4l12 8-12 8Z" : "M8 5v14M16 5v14");
  playback();
  enhance();
}
motion.onclick = () => setMotion(!paused);
reduce.onchange = () => setMotion(reduce.matches);
desktop.onchange = enhance;
resize();
setMotion(paused);

// Intercept desktop hash links once so native and smooth scrolling never compete.
all('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    if (!lenis || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    const destination = target.getBoundingClientRect().top + window.scrollY;
    lenis.scrollTo(target.id === "top" ? 0 : destination, {
      offset: -$("header").offsetHeight,
      onComplete: () => {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      },
    });
  });
});
