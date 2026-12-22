---
paths:
  - "herdr/**"
  - "herdr-app/**"
  - "bin/.local/bin/herdr-*"
  - "nvim/.config/nvim/lua/config/herdr.lua"
---

## Herdr

- Config mirrors tmux: prefix `C-a`, `alt+h/j/k/l` splits, `prefix+H/J/K/L`
  resize, `prefix q` closes a pane, `prefix r` reloads, `prefix w` opens the
  workspace picker.
- `prefix f` (and nvim `<C-f>` inside herdr) runs `herdr-sessionizer` in a
  popup: fzf over the tmux-sessionizer search paths, then focus the workspace
  labelled after the repo or create it there.
- `C-h/j/k/l` run `herdr-navigate`, which sends the key through when the
  focused pane runs vim/nvim/fzf and otherwise focuses the neighbor pane.
  `nvim/.config/nvim/lua/config/herdr.lua` hands focus back to herdr at a
  split edge; it is active only when `$HERDR_PANE_ID` is set and `$TMUX` is not.
- `prefix T` runs `herdr-rename-tab` in a popup: renames the focused tab and
  relabels every tab in the workspace as `N: name` so `prefix 1..9` targets are
  visible (herdr has no tab index display).
- herdr only splits right/down; `herdr-split` does left/up by splitting and
  swapping.
- `prefix E` runs `herdr-equalize-panes` (tmux `select-layout -E`): herdr has
  no equalize action, so it reads `layout.export` over the socket and sets each
  split with `layout.set_split_ratio`.
- `prefix a` toggles to the previous workspace (tmux `C-a C-a`; herdr reserves
  prefix twice for a literal `C-a`). This is the local plugin in
  `herdr/plugins/last-workspace/`, which Stow ignores. Register it once per
  machine with `herdr plugin link "$HOME/dotfiles/herdr/plugins/last-workspace"`.
- Validate with `herdr config check`; reload with `herdr server reload-config`.

## Herdr App

The desktop app (`herdr-app`, terminals run by `hc`) is a separate program
from the `herdr` TUI and does not read `config.toml`. Run `herdr-app --skill`
and read `$HOME/.config/herdr-app/AGENTS.md` before changing its config.

- `keys.json` accepts key sequences (`ctrl-a v`) but shows no hint and times
  out after about a second, and it cannot run shell commands, so two local
  mods carry the tmux-style binds. Shipped layouts and mods are
  read-only: the app restores them at startup, so change a clone instead.
- `layouts/tmux.json` is a clone of `main` whose tab bar is `mods/tmux-tabs`, a
  clone of `sheet-tabs` that shows each tab's number (`cmd-1..9`, `ctrl-a 1..9`).
  Clones get no app updates: after one, diff `main.js` and `sidebar.js` against
  `mods/sheet-tabs` and the layout against `layouts/main.json`. Select it once
  per machine with `herdr-app do layout.switch --name tmux`.
- Kept windows and the theme pick are per layout: after moving to another
  layout, start `tmux-keys` and pick the theme again.
- `mods/tmux-toast`: shows notifications bottom-left, like the TUI's
  `[ui.toast.herdr] position`. The app only does bottom-right (herdr-app issue
  419), so `layouts/tmux.json` sets `"toast": "tmux-toast"` and the mod reopens
  each one as a frameless window. Other layouts keep the stock toast. Post a
  sample with `herdr-app do mod.open --name tmux-toast`.
- `mods/tmux-picker`: "go to" on `ctrl-a w`, `ctrl-a g` and `cmd-p`, instead of
  the shipped `picker`, which lists unnamed tabs as `1` and does not search
  titles (herdr-app issues 1679 and 1930). One row per tab, titled as in the tab
  bar; `ctrl-j/k` move. Tabs that need you come first, then the last used, which
  `tmux-keys` records in shared `tmux-keys.recent`. It reads keys itself because
  a text field may keep `ctrl-k`. `rows.js` has the search and the title rule,
  copied from `tmux-tabs/main.js`: keep the two in step.
- `mods/tmux-prefix`: `ctrl-a` opens it as a popup and the next key runs a
  binding from the table in its `main.js` (`ctrl-a ?` lists them). Prefix
  bindings go in that table, direct keys in `keys.json`.
- `mods/tmux-keys`: draws nothing; runs as a kept, frameless overlay window so
  `keys.json` can reach it as `tmux-keys.<command>`. It does vim-aware
  `ctrl-h/j/k/l`, split left/up (split then swap), last space/pane, the
  sessionizer popup, and the New worktree dialog (`ctrl-a G`, the TUI's
  `prefix+shift+g`). Its `mod.json` lists the last four in the command
  palette. Start it once per machine with
  `herdr-app do mod.open --name tmux-keys`.
- The mod hands keys to vim/nvim/fzf with the `terminal.send_key` command
  (app 0.1.19+), which uses the typing connection. Do not use `hc keys` for
  this: it holds a key until typing in that terminal has paused (up to ~3 s).
  Upstream: herdrdev/herdr-app PR 1554 (issues 679 and 745) would add
  per-program sections to `keys.json`.
- `cmd-h/j/k/l` split directly (Ghostty maps the same keys to tmux's `M-hjkl`),
  so `cmd-h` no longer hides the app.
- `ctrl-a f` (and nvim `<C-f>`) runs `herdr-app-sessionizer` in a popup
  terminal: the same search paths as tmux-sessionizer, then show or create the
  space. Directories match open spaces by folder, not by name.
- nvim detects the app by `$HC_TERMINAL_ID` and checks it before
  `$HERDR_PANE_ID`, which app terminals can inherit stale from the TUI.
- The theme is a per-layout pick, not a file setting: run
  `herdr-app do app.theme --name tokyo-night` once per machine.
- A theme file's top-level colors only style the terminals. The sidebar, bars,
  borders and panel text are derived from them as neutral greys unless the
  file's `colors` block names them (`chrome`, `canvas`, `border`, `muted`,
  `dim`, ...; `theme()` in the app's `AGENTS.md` lists every name).
- The app writes `gpui-kit.d.ts` and `jsconfig.json` into every mod folder,
  through the Stow symlink too; they are gitignored.
- `keys.json` reloads live. Theme and mod edits do not: the app watches its own
  folder and never sees a save that lands in this repo. After changing a mod
  run `herdr-app check "$HOME/.config/herdr-app/mods/<name>"`, then
  `touch -h "$HOME/.config/herdr-app/mods/<name>"` to make the app reload it,
  then `herdr-app status` for errors. After changing the theme run
  `touch -h "$HOME/.config/herdr-app/themes/tokyo-night.json"`.
