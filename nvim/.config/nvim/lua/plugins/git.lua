return {
    {
        "lewis6991/gitsigns.nvim",
        event = { "BufReadPre", "BufNewFile" },
        config = function()
            require("gitsigns").setup({
                current_line_blame = true,
                signs = {
                    add = { text = "▌" },
                    change = { text = "▌" },
                    untracked = { text = "▌" },
                },
                signs_staged = {
                    add = { text = "▌" },
                    change = { text = "▌" },
                },
                on_attach = function(bufnr)
                    local gs = require("gitsigns")
                    local map = function(mode, lhs, rhs, desc)
                        vim.keymap.set(mode, lhs, rhs, { buffer = bufnr, desc = desc })
                    end

                    map("n", "<leader>gb", gs.toggle_current_line_blame, "Toggle line blame")
                    map("n", "<leader>hp", gs.preview_hunk, "Preview hunk")
                    map("n", "<leader>hs", gs.stage_hunk, "Stage hunk")
                    map("n", "<leader>hr", gs.reset_hunk, "Reset hunk")
                    map("n", "]h", function() gs.nav_hunk("next") end, "Next hunk")
                    map("n", "[h", function() gs.nav_hunk("prev") end, "Previous hunk")
                    map("n", "gh", function() gs.nav_hunk("next") end, "Next hunk")
                    map("n", "gH", function() gs.nav_hunk("prev") end, "Previous hunk")
                end,
            })
        end,
    },
    {
        "tpope/vim-fugitive",
        cmd = { "Git", "G", "Gdiffsplit", "Gread", "Gwrite", "Ggrep", "GMove", "GDelete", "GBrowse" },
        keys = {
            { "<leader>gs", "<cmd>Git<CR>", desc = "Git status" },
        },
    },
    {
        -- Maintained fork of sindrets/diffview.nvim, which stopped in 2024.
        "dlyongemallo/diffview-plus.nvim",
        version = "*",
        cmd = { "DiffviewOpen", "DiffviewToggle", "DiffviewFileHistory", "DiffviewClose" },
        keys = {
            { "<leader>gd", "<cmd>DiffviewToggle<CR>", desc = "Diff uncommitted changes" },
            { "<leader>gD", "<cmd>DiffviewOpen origin/HEAD...HEAD --imply-local<CR>", desc = "Diff branch vs default" },
            { "<leader>gh", "<cmd>DiffviewFileHistory %<CR>", desc = "File history" },
            { "<leader>gH", "<cmd>DiffviewFileHistory<CR>", desc = "Branch history" },
            { "<leader>gh", ":DiffviewFileHistory<CR>", mode = "x", desc = "Selection history" },
        },
        opts = {
            enhanced_diff_hl = true,
            keymaps = {
                view = {
                    { "n", "q", "<cmd>DiffviewClose<CR>", { desc = "Close diffview" } },
                },
                file_panel = {
                    { "n", "q", "<cmd>DiffviewClose<CR>", { desc = "Close diffview" } },
                },
                file_history_panel = {
                    { "n", "q", "<cmd>DiffviewClose<CR>", { desc = "Close diffview" } },
                },
            },
        },
    },
}
