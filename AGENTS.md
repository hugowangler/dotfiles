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
- `herdr/` -> `$HOME/.config/herdr/config.toml`; only the file is stowed because
  herdr keeps sockets, logs, and `session.json` in that directory.
- `herdr-app/` -> `$HOME/.config/herdr-app/`; the Herdr desktop app's
  `keys.json`, `themes/tokyo-night.json`, `layouts/tmux.json`,
  `AGENTS.local.md`, and the `tmux-keys`, `tmux-picker`, `tmux-prefix`,
  `tmux-tabs` and `tmux-toast` mods. The rest of that directory (settings,
  shipped layouts and mods, state) belongs to the app and stays unmanaged.
- `idea/` -> `$HOME/.ideavimrc`; kept as IdeaVim reference config.
- `lazygit/` -> `$HOME/.config/lazygit/config.yml` (lazygit reads it there
  because `XDG_CONFIG_HOME` is set; otherwise macOS uses
  `~/Library/Application Support/lazygit`).
- `nvim/` -> `$HOME/.config/nvim/`; Lua config plus committed `lazy-lock.json`.
- `zsh/` -> `$HOME/.zshrc`, `$HOME/.config/starship.toml`, and zsh submodules.

## Commands

```sh
stow -d "$HOME/dotfiles" -t "$HOME" zsh
stow -d "$HOME/dotfiles" -t "$HOME" bin claude ghostty git herdr herdr-app idea lazygit nvim nix opencode tmux zsh
stow -d "$HOME/dotfiles" -t "$HOME" -n -v zsh
```

## Reloading

- zsh: `source ~/.zshrc` or `reloadzsh`.
- tmux: `<prefix> r` or `tmux source-file ~/.tmux.conf`.
- nvim: `:source $MYVIMRC` or restart.

## Neovim And Herdr

- Before changing `nvim/`, read `.claude/rules/neovim.md`.
- Before changing `herdr/`, `herdr-app/`, `bin/.local/bin/herdr-*` or nvim's
  `lua/config/herdr.lua`, read `.claude/rules/herdr.md`.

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

## Git Config

- `core.pager` is delta (configured under `[delta]`); there is no external diff
  tool, so `git diff` piped or run without a TTY is a plain patch.
- lazygit renders diffs through delta too (`git.diffRenderers`); `|` cycles
  to git's `--color-words` and plain diffs.

## Commits

- Use conventional lowercase prefixes without scopes: `feat`, `fix`, `chore`,
  `docs`, or `refactor`.
- Keep commit subject lines under 72 characters.
