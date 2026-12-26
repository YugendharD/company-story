const $ = id => document.getElementById(id);
const UNITS = { rupees: 1, lakhs: 1e5, crores: 1e7 };
const esc = t => String(t ?? "not given").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const money = n => {
  const a = Math.abs(n), s = n < 0 ? "−" : "";
  if (a >= 1e7) return s + "₹" + +(a / 1e7).toFixed(2) + " crore";
  if (a >= 1e5) return s + "₹" + +(a / 1e5).toFixed(2) + " lakh";
  return s + "₹" + a.toLocaleString("en-IN");
};
const fy = y => y + "-" + String(y + 1).slice(2);

// Accepts 2019-10-29 and 29/10/2019
function readDate(t) {
  const m = String(t).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const iso = m ? `${m[3]}-${m[2]}-${m[1]}` : String(t);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && !isNaN(Date.parse(iso)) ? iso : null;
}

// Cleans the data and notes every problem found
function clean(data) {
  if (!data || !Array.isArray(data.filings)) throw new Error("This file has no list of filings.");
  const issues = [], seen = new Map(), list = [];
  for (const f of data.filings) {
    const date = f && readDate(f.filed);
    if (!date || !f.form) { issues.push(`A filing (${f?.id ?? "no number"}) has no form name or a bad date, so we left it out.`); continue; }
    const item = { ...f, filed: date };
    const key = f.id ?? JSON.stringify(item);
    if (seen.has(key)) {
      const same = seen.get(key) === JSON.stringify(item);
      issues.push(`Filing ${key} appears more than once${same ? "" : " with different details"}. We counted the first copy only.`);
      continue;
    }
    seen.set(key, JSON.stringify(item));
    const y = String(f.financial_year ?? "").match(/^\d{4}/);
    item.year = y ? +y[0] : +date.slice(0, 4) - (+date.slice(5, 7) < 4 ? 1 : 0);
    list.push(item);
  }
  if (!list.length) throw new Error("No readable filings in this file.");

  const accounts = new Map();
  list.filter(f => f.form === "Accounts").sort((a, b) => a.filed.localeCompare(b.filed)).forEach(f => {
    const u = UNITS[f.unit];
    if (!u || typeof f.revenue !== "number" || typeof f.profit !== "number") {
      issues.push(`Accounts for ${fy(f.year)} have missing figures or an unknown unit, so we left them out.`); return;
    }
    const old = accounts.get(f.year);
    const a = { year: f.year, revenue: f.revenue * u, profit: f.profit * u, unit: f.unit };
    if (old) issues.push(`${fy(f.year)} accounts were filed again. Revenue changed from ${money(old.revenue)} to ${money(a.revenue)}, profit from ${money(old.profit)} to ${money(a.profit)}. We use the latest.`);
    accounts.set(f.year, a);
  });
  const years = [...accounts.values()].sort((a, b) => a.year - b.year);

  // A sudden 20x+ drop in a "lakhs" filing that fits as crores is a likely unit mistake
  years.forEach((a, i) => {
    const prev = years[i - 1];
    if (prev && a.unit === "lakhs" && a.revenue > 0 && a.revenue < prev.revenue / 20 && a.revenue * 100 < prev.revenue * 5) {
      issues.push(`${fy(a.year)} revenue is marked as ${money(a.revenue)}, far below the year before. It was most likely in crores, so we show ${money(a.revenue * 100)}. Please confirm with the original document.`);
      a.revenue *= 100; a.profit *= 100; a.fixed = true;
    }
  });

  if (years.length) {
    const first = years[0].year, last = years[years.length - 1].year;
    const noAccounts = [], noReturn = [];
    for (let y = first; y <= last; y++) {
      if (!accounts.has(y)) noAccounts.push(fy(y));
      if (!list.some(f => f.form === "Annual return" && f.year === y)) noReturn.push(fy(y));
    }
    if (noAccounts.length) issues.push(`No usable accounts for ${noAccounts.join(", ")}. We show a gap, not zero.`);
    if (noReturn.length) issues.push(`This data has no annual return for ${noReturn.join(", ")}.`);
  }

  list.filter(f => f.form === "Loan repaid").forEach(r => {
    const loan = list.find(f => f.form === "Loan registered" && f.lender === r.lender && f.amount_inr === r.amount_inr);
    if (!loan || r.filed < loan.filed) {
      r.doubt = true;
      issues.push(`A loan repayment is dated ${r.filed}, ${loan ? "before the loan was registered on " + loan.filed : "but no matching loan is listed"}. The date or record needs checking.`);
    }
  });
  return { name: data.company || "Unnamed company", note: data.note, list, years, issues };
}

function describe(f) {
  const amount = n => typeof n === "number" ? money(n) : "an amount not given";
  switch (f.form) {
    case "Incorporation": return `Company started. Directors: ${[].concat(f.directors ?? "not given").join(", ")}`;
    case "Share allotment": return `Raised ${amount(f.raised_inr)} by issuing ${f.shares ?? "new"} shares`;
    case "Loan registered": return `Borrowed ${amount(f.amount_inr)} from ${f.lender}`;
    case "Loan repaid": return `Repaid ${amount(f.amount_inr)} to ${f.lender}${f.doubt ? " (date doubtful)" : ""}`;
    case "Director joined": return `${f.name} joined as director`;
    case "Director left": return `${f.name} left as director`;
    case "Annual return": return `Annual return: ${f.shareholders ?? "unknown"} shareholders`;
    default: return f.form;
  }
}

function bars(title, years, key) {
  const max = Math.max(...years.map(a => Math.abs(a[key])), 1);
  let rows = "";
  for (let y = years[0].year; y <= years[years.length - 1].year; y++) {
    const a = years.find(x => x.year === y);
    rows += `<div class="row"><span>${fy(y)}${a?.fixed ? "*" : ""}</span><span class="track">${a ? `<span class="bar ${a[key] < 0 ? "loss" : ""}" style="width:${Math.abs(a[key]) / max * 100}%"></span>` : ""}</span><span>${a ? (a[key] < 0 ? "Loss " : "") + money(Math.abs(a[key])) : "Missing"}</span></div>`;
  }
  return `<h2>${title}</h2><div class="${key}">${rows}</div>`;
}

function show({ name, note, list, years, issues }) {
  const last = years[years.length - 1], prev = years[years.length - 2];
  let top = `<h1>There are no usable accounts to tell a money story yet.</h1>`, charts = "";
  if (last) {
    const first = years[0];
    const headline = years.length < 2 ? `Revenue was ${money(last.revenue)} in ${fy(last.year)}.`
      : `Revenue ${last.revenue >= first.revenue ? "grew" : "fell"} from ${money(first.revenue)} to ${money(last.revenue)} between ${fy(first.year)} and ${fy(last.year)}.`;
    const growth = prev && prev.revenue > 0 && prev.year === last.year - 1 ? Math.round((last.revenue / prev.revenue - 1) * 100) + "%" : "Not available";
    top = `<h1>${headline}</h1><dl class="numbers">
      <div><dd>${money(last.revenue)}</dd><dt>Revenue, ${fy(last.year)}</dt></div>
      <div><dd>${money(last.profit)}</dd><dt>${last.profit < 0 ? "Loss" : "Profit"}, ${fy(last.year)}</dt></div>
      <div><dd>${growth}</dd><dt>Revenue change in one year</dt></div></dl>`;
    charts = bars("Revenue", years, "revenue") + bars("Profit and loss", years, "profit")
      + (years.some(a => a.fixed) ? "<p>* Corrected by us. See the problems below.</p>" : "");
  }
  const allYears = [...new Set(list.map(f => f.year))].sort((a, b) => a - b);
  const timeline = allYears.map(y => {
    const items = list.filter(f => f.year === y && f.form !== "Accounts").sort((a, b) => a.filed.localeCompare(b.filed)).map(f => `<li>${esc(describe(f))}</li>`);
    const a = years.find(x => x.year === y);
    if (a) items.unshift(`<li>${a.profit < 0 ? "Made a loss of" : "Made a profit of"} ${money(Math.abs(a.profit))} on revenue of ${money(a.revenue)}</li>`);
    return `<h3>${fy(y)}</h3><ul>${items.join("")}</ul>`;
  }).join("");
  $("story").innerHTML = `<p class="company">${esc(name)}</p>${top}
    ${issues.length ? `<a class="warn" href="#problems">${issues.length} things in these filings need your attention</a>` : ""}
    ${charts}<h2>Year by year</h2><div class="timeline">${timeline}</div>
    <h2 id="problems">Problems we found and what we did</h2>
    ${issues.length ? `<ol class="issues">${issues.map(i => `<li>${esc(i)}</li>`).join("")}</ol>` : "<p>Our checks found no problems.</p>"}
    ${note ? `<p>${esc(note)}</p>` : ""}`;
}

function load(text) {
  try {
    if (!text.trim()) throw new Error("The file is empty.");
    let data;
    try { data = JSON.parse(text); } catch { throw new Error("This is not a valid JSON file."); }
    show(clean(data));
    $("error").hidden = true;
  } catch (e) {
    $("error").textContent = e.message + " Please choose another file.";
    $("error").hidden = false;
    $("story").innerHTML = "";
  }
}

$("file").addEventListener("change", async e => { if (e.target.files[0]) load(await e.target.files[0].text()); e.target.value = ""; });
fetch("filings.json").then(r => { if (!r.ok) throw 0; return r.text(); }).then(load)
  .catch(() => load(""));
