-- Seamless <C-h/j/k/l> between nvim splits and herdr panes, like
-- vim-tmux-navigator. herdr sends these keys through to nvim (the TUI via
-- bin/.local/bin/herdr-navigate, the app via its tmux-keys mod); at a split
-- edge nvim hands focus back.
--
-- Check the app first: its terminals can inherit a stale HERDR_PANE_ID when
-- herdr-core was started from inside a TUI pane.
local in_app = vim.env.HC_TERMINAL_ID ~= nil
if vim.env.TMUX or not (in_app or vim.env.HERDR_PANE_ID) then
    return
end

local directions = {
    h = "left",
    j = "down",
    k = "up",
    l = "right",
}

local function focus_command(direction)
    if in_app then
        return { "herdr-app", "do", "pane.go", "--direction", direction }
    end
    return {
        "herdr",
        "pane",
        "focus",
        "--pane",
        vim.env.HERDR_PANE_ID,
        "--direction",
        direction,
    }
end

for key, direction in pairs(directions) do
    vim.keymap.set("n", "<C-" .. key .. ">", function()
        local win = vim.api.nvim_get_current_win()
        vim.cmd.wincmd(key)
        if vim.api.nvim_get_current_win() == win then
            vim.system(focus_command(direction), { detach = true })
        end
    end, { desc = "Navigate " .. direction .. " (herdr-aware)" })
end
