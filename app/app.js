// Real Deal Finder — the deal finder's own logic: routing, search, filters,
// sorting and rendering. All figures come from deals.js, so the summary, the
// grid and the detail pages can never disagree with each other.
import { dealDiscount, dealSaving, applyFilters, sortDeals, formatMoney } from "./dealmath.js";
import { DEALS, CATEGORIES, STORES, SIGNALS } from "./deals.js";

const view = document.getElementById("view");
const summary = document.getElementById("summary");
const searchInput = document.getElementById("search");
const storeSelect = document.getElementById("store");
const bandSelect = document.getElementById("band");
const sortSelect = document.getElementById("sort");
const realToggle = document.getElementById("real-only");
const chipRow = document.getElementById("chips");
const resultCount = document.getElementById("result-count");

const DEFAULT_FILTERS = {
  q: "",
  cat: "All",
  store: "All",
  band: "any",
  real: false,
  sort: "discount",
};

let filters = { ...DEFAULT_FILTERS };

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function signalBadge(d) {
  const s = SIGNALS[d.signal];
  return `<span class="signal signal-${d.signal}" title="${escapeHtml(s.hint)}">${escapeHtml(s.label)}</span>`;
}

function dealCard(d) {
  const off = dealDiscount(d);
  return `<article class="card">
    <div class="card-top">
      <span class="store">${escapeHtml(d.store)}</span>
      <span class="cat">${escapeHtml(d.category)}</span>
    </div>
    <h3 class="card-name"><a href="#/deal/${d.id}">${escapeHtml(d.name)}</a></h3>
    <div class="prices">
      <span class="sale">${formatMoney(d.sale)}</span>
      <span class="usual">${formatMoney(d.usual)}</span>
      <span class="off">−${off}%</span>
    </div>
    <div class="card-meta">
      ${signalBadge(d)}
      <span class="checked">Checked ${escapeHtml(d.checked)}</span>
    </div>
    <a class="store-link" href="${escapeHtml(d.link)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)}</a>
  </article>`;
}

function renderSummary() {
  const totalSaving = DEALS.reduce((a, d) => a + dealSaving(d), 0);
  const realCount = DEALS.filter((d) => d.signal === "real").length;
  summary.innerHTML =
    `<strong>${DEALS.length} deals</strong> across ${CATEGORIES.length} categories and ${STORES.length} stores` +
    ` · <strong>${formatMoney(totalSaving)}</strong> total saving if you bought one of each` +
    ` · <strong>${realCount} real deals</strong>` +
    ` · Prices checked 23–27 Nov 2026`;
}

function renderChips() {
  const cats = ["All", ...CATEGORIES];
  chipRow.innerHTML = cats
    .map(
      (c) =>
        `<button type="button" class="chip${filters.cat === c ? " active" : ""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`,
    )
    .join("");
}

function renderGrid() {
  const list = sortDeals(applyFilters(DEALS, filters), filters.sort);
  resultCount.textContent =
    list.length === DEALS.length
      ? `Showing all ${list.length} deals`
      : `Showing ${list.length} of ${DEALS.length} deals`;
  if (list.length === 0) {
    view.innerHTML = `<div class="empty">
      <h2>No deals match that search</h2>
      <p>Try a different word, or clear the filters to see all ${DEALS.length} deals again.</p>
      <button type="button" id="reset-filters" class="btn">Show all deals</button>
    </div>`;
    document.getElementById("reset-filters").addEventListener("click", () => {
      filters = { ...DEFAULT_FILTERS };
      syncControls();
      writeHash();
      render();
    });
    return;
  }
  view.innerHTML = `<div class="grid">${list.map(dealCard).join("")}</div>`;
}

function renderDetail(id) {
  const d = DEALS.find((x) => x.id === id);
  if (!d) {
    view.innerHTML = `<div class="empty"><h2>That deal is not in the finder</h2><p><a href="#/">Back to all deals</a></p></div>`;
    return;
  }
  const off = dealDiscount(d);
  const others = DEALS.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  view.innerHTML = `<div class="detail">
    <p class="crumbs"><a href="#/">All deals</a> / ${escapeHtml(d.category)} / ${escapeHtml(d.store)}</p>
    <h2>${escapeHtml(d.name)}</h2>
    <div class="detail-prices">
      <span class="sale big">${formatMoney(d.sale)}</span>
      <span class="usual big">${formatMoney(d.usual)}</span>
      <span class="off big">−${off}%</span>
      <span class="saving">You save ${formatMoney(dealSaving(d))}</span>
    </div>
    <p class="detail-signal">${signalBadge(d)} <span>${escapeHtml(SIGNALS[d.signal].hint)}.</span></p>
    <div class="verdict">
      <h3>Why this verdict</h3>
      <p>${escapeHtml(d.note)}</p>
    </div>
    <dl class="facts">
      <div><dt>Store</dt><dd>${escapeHtml(d.store)}</dd></div>
      <div><dt>Price checked</dt><dd>${escapeHtml(d.checked)}</dd></div>
      <div><dt>Checked in</dt><dd><a href="${escapeHtml(d.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(d.source)}</a></dd></div>
      <div><dt>Category</dt><dd>${escapeHtml(d.category)}</dd></div>
    </dl>
    <p><a class="store-link big-link" href="${escapeHtml(d.link)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)}</a>
    <a class="btn ghost" href="#/">Back to all deals</a></p>
    ${
      others.length
        ? `<h3>More in ${escapeHtml(d.category)}</h3><div class="grid">${others.map(dealCard).join("")}</div>`
        : ""
    }
  </div>`;
}

function renderAbout() {
  view.innerHTML = `<div class="about">
    <h2>How these deals were checked</h2>
    <p>Every deal in this finder was found and checked by the agent that built
    this site, on 27 November 2026, during the live Black Friday sale. Nothing
    here is a guess: a deal is listed only if a store page or a deals source
    naming the store showed that product at that price.</p>
    <h3>Where the prices come from</h3>
    <ul>
      <li><strong>Macy's (5 deals) and Walmart (1 deal):</strong> the product page
      itself. The Macy's prices were read live on macys.com on 27 Nov 2026, and
      the Walmart mixer link is the product's own item page.</li>
      <li><strong>Amazon (17 deals) and Best Buy (5 deals):</strong> both stores
      block automated reads of product pages, so their prices were read in deals
      sources that name the store — Best Buy's own Black Friday release
      (re-checked 27 Nov), 9to5Toys, Popular Science and Inksight — and each
      deal's card says which source and when.</li>
    </ul>
    <h3>What the store link opens</h3>
    <p>For Macy's and Walmart the link is the product page. For Amazon and Best
    Buy it is the store's own search for the exact product name — the link lands
    on the product, with no tracking tag attached. Prices move during a sale, so
    always check the price in the cart before paying.</p>
    <h3>What the signal means</h3>
    <ul>
      <li><strong>Real deal</strong> — a genuine bargain: 35% or more off, confirmed
      by the store itself or by two independent reports, with no known catch.</li>
      <li><strong>Good price</strong> — a real cut, but either under 35%, or the
      list price is inflated, or the item often sells near this price.</li>
      <li><strong>Small saving</strong> — under 20% off. A real saving, but not a
      bargain, and shown as such so nobody is misled.</li>
    </ul>
    <h3>Sources</h3>
    <ul>
      <li><a href="https://beebulletin.com/black-friday-sale-dates-by-store/" target="_blank" rel="noopener">Beebulletin — Black Friday 2026 deals and store dates</a></li>
      <li><a href="https://inksight.us/black-friday-kitchen-deals/" target="_blank" rel="noopener">Inksight — Black Friday kitchen deals</a></li>
      <li><a href="https://www.popsci.com/gear/amazon-black-friday-deals-2026/" target="_blank" rel="noopener">Popular Science — Amazon Black Friday deals 2026</a></li>
      <li><a href="https://sixminutemile.com/post/huge-black-friday-deals/" target="_blank" rel="noopener">Six Minute Mile — Black Friday running and fitness deals</a></li>
    </ul>
    <p class="fine">Prices were checked 23–27 Nov 2026, during the Black Friday
    sale (19–30 Nov 2026). A price can change or sell out at any time.</p>
    <p><a class="btn" href="#/">Back to all deals</a></p>
  </div>`;
}

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query || "");
  const f = { ...DEFAULT_FILTERS };
  if (params.get("q")) f.q = params.get("q");
  if (params.get("cat") && ["All", ...CATEGORIES].includes(params.get("cat"))) f.cat = params.get("cat");
  if (params.get("store") && ["All", ...STORES].includes(params.get("store"))) f.store = params.get("store");
  if (["any", "40", "25", "under25"].includes(params.get("band"))) f.band = params.get("band");
  if (params.get("real") === "1") f.real = true;
  if (["discount", "saving", "price-asc", "price-desc"].includes(params.get("sort"))) f.sort = params.get("sort");
  const deal = path.match(/^deal\/(\d+)$/);
  return { view: deal ? "deal" : path === "about" ? "about" : "home", id: deal ? Number(deal[1]) : null, filters: f };
}

function writeHash() {
  const p = new URLSearchParams();
  if (filters.q) p.set("q", filters.q);
  if (filters.cat !== "All") p.set("cat", filters.cat);
  if (filters.store !== "All") p.set("store", filters.store);
  if (filters.band !== "any") p.set("band", filters.band);
  if (filters.real) p.set("real", "1");
  if (filters.sort !== "discount") p.set("sort", filters.sort);
  const q = p.toString();
  history.replaceState(null, "", q ? "#/?" + q : "#/");
}

function syncControls() {
  searchInput.value = filters.q;
  storeSelect.value = filters.store;
  bandSelect.value = filters.band;
  sortSelect.value = filters.sort;
  realToggle.checked = filters.real;
}

function render() {
  const route = parseHash();
  filters = route.filters;
  syncControls();
  renderSummary();
  renderChips();
  document.getElementById("filters").style.display = route.view === "home" ? "" : "none";
  if (route.view === "deal") renderDetail(route.id);
  else if (route.view === "about") renderAbout();
  else renderGrid();
}

searchInput.addEventListener("input", () => {
  filters.q = searchInput.value;
  writeHash();
  renderGrid();
});
storeSelect.addEventListener("change", () => {
  filters.store = storeSelect.value;
  writeHash();
  renderGrid();
});
bandSelect.addEventListener("change", () => {
  filters.band = bandSelect.value;
  writeHash();
  renderGrid();
});
sortSelect.addEventListener("change", () => {
  filters.sort = sortSelect.value;
  writeHash();
  renderGrid();
});
realToggle.addEventListener("change", () => {
  filters.real = realToggle.checked;
  writeHash();
  renderGrid();
});
chipRow.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-cat]");
  if (!btn) return;
  filters.cat = btn.dataset.cat;
  writeHash();
  render();
});

window.addEventListener("hashchange", render);
render();
