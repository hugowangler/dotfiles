---
paths:
  - "nvim/**"
---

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
