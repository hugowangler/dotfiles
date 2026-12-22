# AGENTS.md

Personal macOS dotfiles repo. It has no application build, lint, or test pipeline;
changes are config-only and deploy to `$HOME` with GNU Stow.

## Boundaries

- Worktree edits are limited to `/Users/hugo/dotfiles` unless explicitly
  requested otherwise.
- Read-only inspection outside the repo is allowed when the user explicitly
  asks to debug deployed config or runtime state, including files under
  `$HOME/.config`, `$HOME/.local/share`, and similar locations.
- Do not edit deployed symlink targets under `$HOME/.config`,
  `$HOME/.local/share`, etc.; make persistent config changes in this dotfiles
  repo instead.
- Top-level directories are Stow packages whose internal paths mirror `$HOME`.
- `.ignore` excludes `zsh/oh-my-zsh/` and `zsh/plugins/` from `rg`/`fd`; those
  paths are submodules, not local source to edit.
- Never modify submodule contents. Configure zsh plugins from `zsh/.zshrc`.
- Do not add secrets, private keys, tokens, generated caches, or local machine
  state. Existing `opencode` MCP config should not be used as a pattern for
  adding more inline credentials; prefer environment interpolation.

## Packages

- `bin/` -> `$HOME/.local/bin/`; contains `tmux-sessionizer`, `tmux-equalize-panes`,
  `herdr-navigate`, `herdr-split`, `herdr-sessionizer`, `herdr-rename-tab`,
  `herdr-equalize-panes`, and `herdr-app-sessionizer`.
- `claude/` -> `$HOME/.claude/themes/`; Claude Code custom themes only (select
  with `/theme`). Settings and state in `$HOME/.claude` stay unmanaged.
- `ghostty/` -> `$HOME/.config/ghostty/config`.
- `git/` -> `$HOME/.config/git/config`.
- `herdr/` -> `$HOME/.config/herdr/config.toml`; only the file is stowed because
  herdr keeps sockets, logs, and `session.json` in that directory.
- `herdr-app/` -> `$HOME/.config/herdr-app/`; the Herdr desktop app's
  `keys.json`, `themes/tokyo-night.json`, `AGENTS.local.md`, and the
  `tmux-keys` and `tmux-prefix` mods. The rest of that directory (settings,
  layouts, shipped mods, state) belongs to the app and stays unmanaged.
- `idea/` -> `$HOME/.ideavimrc`; kept as IdeaVim reference config.
- `lazygit/` -> `$HOME/.config/lazygit/config.yml` (lazygit reads it there
  because `XDG_CONFIG_HOME` is set; otherwise macOS uses
  `~/Library/Application Support/lazygit`).
- `nvim/` -> `$HOME/.config/nvim/`; Lua config plus committed `lazy-lock.json`.
- `nix/` -> `$HOME/.config/nix/nix.conf`.
- `opencode/` -> `$HOME/.config/opencode/opencode.json`.
- `tmux/` -> `$HOME/.tmux.conf`.
- `zsh/` -> `$HOME/.zshrc`, `$HOME/.config/starship.toml`, and zsh submodules.

## Commands

```sh
stow -d "$HOME/dotfiles" -t "$HOME" zsh
stow -d "$HOME/dotfiles" -t "$HOME" bin claude ghostty git herdr herdr-app idea lazygit nvim nix opencode tmux zsh
stow -d "$HOME/dotfiles" -t "$HOME" -n -v zsh
```

```sh
git clone --recurse-submodules <url>
git submodule update --remote --merge
```

```sh
nvim +"Lazy"
nvim +"Lazy sync" +qall
```

## Reloading

- zsh: `source ~/.zshrc` or `reloadzsh`.
- tmux: `<prefix> r` or `tmux source-file ~/.tmux.conf`.
- nvim: `:source $MYVIMRC` or restart.

## Neovim

- Entry flow is `init.lua` -> `lua/config/lazy.lua` -> core config in
  `lua/config/` plus auto-discovered plugin specs in `lua/plugins/*.lua`.
- Use Lua only; target Neovim 0.11+ APIs.
- Lua style here is 4-space indentation and double-quoted strings.
- Prefer `opts = {}` in lazy.nvim specs when setup is a plain table; use
  `config = function()` only for extra logic.
- Lazy-load plugins with `event`, `keys`, `cmd`, or `ft`; keymaps need
  `desc = "..."`.
- LSP uses native `vim.lsp.config()` / `vim.lsp.enable()`, not deprecated
  `require("lspconfig").SERVER.setup()`.
- Mason ensures `gopls`, `lua_ls`, `bashls`, and `ts_ls`. External servers
  `ty`, `ruff`, and rustup's `rust_analyzer` are enabled directly.
- Format-on-save is globally controlled by `vim.g.autoformat` and toggled with
  `<leader>uf`.
- Which-key groups include `<leader>f`, `<leader>g`, `<leader>h`, `<leader>q`,
  `<leader>r`, `<leader>t`, `<leader>o`, and `<leader>u`; put new toggles under
  `<leader>u` and avoid new top-level prefixes unless clearly needed.
- `q` macro recording is disabled; `<leader>um` records macros. `q:` is also
  disabled.
- `<C-f>` launches `tmux-sessionizer` in a new tmux window.

## Shell And Tmux

- zsh sources oh-my-zsh from `$HOME/dotfiles/zsh/oh-my-zsh` directly.
- zsh plugin submodules are sourced manually from `$HOME/dotfiles/zsh/plugins/`,
  not through oh-my-zsh's `plugins=(...)` mechanism.
- Shell style in local zsh code: `$HOME` over `~` in assignments, quote variables,
  `function name() { ... }`, 2-space indentation, and `command -v` over `which`.
- Keep `zsh/.stow-local-ignore` updated when adding directories that Stow should
  not symlink.
- Tmux prefix is `C-a`; panes/windows are 1-indexed; status bar is at the top.
- `focus-events on` is intentional for Neovim autoread and gitsigns behavior.
- `C-h/j/k/l` is shared with vim-tmux-navigator. `M-h/j/k/l` splits panes and
  preserves the current pane path.
- TPM plugins are `tmux-yank`, `tmux-resurrect`, and `tmux-continuum`.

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
  mods carry the tmux-style binds. Shipped layouts and mods are read-only;
  nothing here clones or edits them.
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

## Git Config

- GPG signing is enabled by default.
- GitHub HTTPS URLs are rewritten to SSH.
- Pulls are fast-forward only.
- `core.pager` is delta (configured under `[delta]`); there is no external diff
  tool, so `git diff` piped or run without a TTY is a plain patch.
- lazygit renders diffs through delta too (`git.diffRenderers`); `|` cycles
  to git's `--color-words` and plain diffs.

## Commits

- Use conventional lowercase prefixes without scopes: `feat`, `fix`, `chore`,
  `docs`, or `refactor`.
- Keep commit subject lines under 72 characters.
