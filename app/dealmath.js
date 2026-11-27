// Deal math, DOM-free so it is testable with node --test: money formatting,
// discount and saving from the two prices, and the filter/sort rules the
// finder applies. The site and the tests both read this module, so the grid,
// the detail pages and the summary can never disagree.
export function formatMoney(n) {
  return "$" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function dealDiscount(d) {
  return Math.round((1 - d.sale / d.usual) * 100);
}

export function dealSaving(d) {
  return Math.round((d.usual - d.sale) * 100) / 100;
}

export function bandOf(d) {
  const p = dealDiscount(d);
  if (p >= 40) return "40";
  if (p >= 25) return "25";
  return "under25";
}

export function applyFilters(list, f) {
  const q = f.q.trim().toLowerCase();
  return list.filter((d) => {
    if (q && !(d.name + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    if (f.cat !== "All" && d.category !== f.cat) return false;
    if (f.store !== "All" && d.store !== f.store) return false;
    if (f.band !== "any" && bandOf(d) !== f.band) return false;
    if (f.real && d.signal !== "real") return false;
    return true;
  });
}

export function sortDeals(list, sort) {
  const out = [...list];
  if (sort === "discount") out.sort((a, b) => dealDiscount(b) - dealDiscount(a) || a.sale - b.sale);
  if (sort === "saving") out.sort((a, b) => dealSaving(b) - dealSaving(a));
  if (sort === "price-asc") out.sort((a, b) => a.sale - b.sale);
  if (sort === "price-desc") out.sort((a, b) => b.sale - a.sale);
  return out;
}
