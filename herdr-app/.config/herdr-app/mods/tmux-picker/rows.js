// What the picker lists and how it searches, apart from the drawing.

// Copied from tmux-tabs (sheet-tabs), so a row reads like the tab does: an
// unnamed tab follows its agent's title, a name the person gave stays.
const clean = (s) => (s ?? "").replace(/^[^\p{L}\p{N}\p{Ps}\p{Pi}]+/u, "").replace(/^\[ [!.] \] /, "").trim();
function label(tab, lead) {
  const prog = lead?.program?.name;
  const base = tab.named ? tab.name : prog ?? "Terminal";
  if (!lead?.program?.agent) return base;
  const live = clean(lead.title);
  const path = /^[~/]|^[A-Za-z]:\\/.test((lead.title ?? "").replace(/^[^\p{L}\p{N}~/]+/u, ""));
  const telling = live && live !== lead.terminal && live !== prog && !path && !live.includes("@") && live.toLowerCase() !== lead.program.key;
  return (tab.name === prog || !tab.named) && telling ? live : base;
}

// One row per tab: those that need you, then the last used, then sidebar
// order. The tab you are on goes last, so Enter alone goes somewhere else.
export function tabRows(spaces, panes, recent = []) {
  const rows = spaces.flatMap((space) => space.tabs.map((tab) => {
    const mine = panes.filter((p) => p.tab === tab.id);
    const lead = mine.find((p) => p.program?.agent) ?? mine[0];
    return {
      id: tab.id,
      space: space.name,
      machine: space.machine,
      branch: lead?.branch ?? space.branch,
      label: label(tab, lead),
      status: tab.status,
      here: space.active && tab.active,
      words: [space.machine, space.branch, tab.name, ...mine.flatMap((p) => [p.title, p.name, p.branch, p.program?.name])].filter(Boolean),
    };
  }));
  const used = (row) => (recent.includes(row.id) ? recent.indexOf(row.id) : Infinity);
  const urgent = (row) => ({ blocked: 0, done: 1 })[row.status] ?? 2;
  const compare = (a, b) => (a === b ? 0 : a < b ? -1 : 1);
  return rows.sort((a, b) => a.here - b.here || compare(urgent(a), urgent(b)) || compare(used(a), used(b)));
}

// Whether the letters of word appear in text in that order ("ff" in "featureforge").
function scattered(word, text) {
  let at = -1;
  return [...word].every((letter) => (at = text.indexOf(letter, at + 1)) >= 0);
}

function score(word, row) {
  const shown = [row.space, row.label].map((s) => s.toLowerCase());
  if (shown.some((s) => s.startsWith(word) || s.split(/[^\p{L}\p{N}]+/u).some((part) => part.startsWith(word)))) return 4;
  if (shown.some((s) => s.includes(word))) return 3;
  if (row.words.some((s) => s.toLowerCase().includes(word))) return 2;
  // Titles are long enough to contain almost any scattered letters.
  return scattered(word, shown[0]) ? 1 : 0;
}

// Rows matching every typed word, in any order; the best matches first.
export function search(rows, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return rows
    .map((row) => ({ row, scores: words.map((word) => score(word, row)) }))
    .filter(({ scores }) => scores.every(Boolean))
    .map(({ row, scores }) => ({ row, total: scores.reduce((sum, n) => sum + n, 0) }))
    .sort((a, b) => b.total - a.total)
    .map(({ row }) => row);
}

// The query after a key press, or null when the key does not edit it.
export function edit(query, e) {
  const { control, alt, platform } = e.modifiers ?? {};
  if (e.keystroke === "ctrl-u" || e.keystroke === "cmd-backspace") return "";
  if (e.keystroke === "ctrl-w" || e.keystroke === "alt-backspace") return query.replace(/\S*\s*$/, "");
  if (e.key === "backspace") return [...query].slice(0, -1).join("");
  if (control || platform || /^(cmd|ctrl)-/.test(e.keystroke) || !e.key_char || /\p{Cc}/u.test(e.key_char)) return null;
  return alt && e.key_char === e.key ? null : query + e.key_char;
}
