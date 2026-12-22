# Local setup

`keys.json`, `themes/tokyo-night.json`, `layouts/tmux.json`, `mods/tmux-keys/`,
`mods/tmux-picker/`, `mods/tmux-prefix/`, `mods/tmux-tabs/`, `mods/tmux-toast/` and this file are symlinks into `~/dotfiles/herdr-app/` (GNU Stow). Edit them
there or here, it is the same file. Everything else in this folder is the
app's own and unmanaged.

`keys.json` still reloads live. The theme and the mods do not: a save lands
in `~/dotfiles`, which the app does not watch. After editing one, run
`touch -h ~/.config/herdr-app/mods/<name>` (or
`touch -h ~/.config/herdr-app/themes/tokyo-night.json`) to reload it, then
`herdr-app status`.

The keys mirror the tmux and herdr TUI config in the same dotfiles:

- `ctrl-a` is a tmux-style prefix: it opens the `tmux-prefix` popup, whose
  next key runs a binding from the table in `mods/tmux-prefix/main.js`
  (`ctrl-a ?` lists them). Add prefix bindings there, not in `keys.json`.
- `ctrl-h/j/k/l` move between panes, except that nvim/vim/fzf get the key
  (vim-tmux-navigator) through `terminal.send_key`; `hc keys` would hold it
  until typing pauses.
  `cmd-h/j/k/l` split left/down/up/right.
- `mods/tmux-keys` holds the logic those keys need (navigation, split
  left/up, last space/pane, sessionizer popup, the New worktree dialog on
  `ctrl-a G`). It draws nothing and runs as
  a kept, frameless window; `keys.json` reaches it as `tmux-keys.<command>`.
  If those keys do nothing, it is not running:
  `herdr-app do mod.open --name tmux-keys` (once; it is kept across restarts).
- `ctrl-a w`, `ctrl-a g` and `cmd-p` open `mods/tmux-picker` (go to a tab by
  space or title, keyboard only) instead of the shipped `picker`.
- The `tmux` layout is a clone of `main` with `mods/tmux-tabs` (a clone of
  `sheet-tabs`) as its tab bar, which numbers the tabs, and
  `mods/tmux-toast` as its `"toast"`, which shows notifications bottom-left.
- The theme is a pick on the `tmux` layout: `herdr-app do app.theme --name tokyo-night`.
