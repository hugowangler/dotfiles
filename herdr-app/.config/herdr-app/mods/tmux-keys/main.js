// The logic behind the tmux-style keys in keys.json that a plain command
// can't express. It draws nothing: it runs as a kept, frameless window
// (mod.json) so that keys.json's "tmux-keys.<command>" always has a copy to
// reach. Open it once per machine: herdr-app do mod.open --name tmux-keys
//
//   left | down | up | right   vim-tmux-navigator: nvim/vim/fzf get the
//                              ctrl key, anything else moves pane focus
//   split-left | split-up      pane.split only goes right/down: split, swap
//   last-space | last-pane     tmux switch-client -l / select-pane -l
//   send-prefix                a literal ctrl-a for the program
//   sessionizer                herdr-app-sessionizer (fzf) in a popup terminal
//   new-worktree               the shipped New worktree dialog (herdr TUI
//                              prefix G), for the focused pane's repo

import { View, div } from "gpui-kit";
import { nextCommand, focused, panes, spaces, terminals, run, hc, home, openOverlay, notify, checking, shared, setShared } from "herdr";

const VIM = /^g?\.?(view|l?n?vim?x?|fzf)(diff)?(-wrapped)?$/i;
const CTRL = { left: "ctrl-h", down: "ctrl-j", up: "ctrl-k", right: "ctrl-l" };
const SPLIT = { "split-left": ["right", "left"], "split-up": ["down", "up"] };

export default class TmuxKeys extends View {
  init(_props, cx) {
    this.spaces = [null, null]; // [current, previous]
    this.panes = {}; // tab -> [current, previous]
    if (checking()) return;
    cx.spawn(async (cx) => {
      for (;;) {
        const command = await nextCommand();
        this.handle(command, cx).catch((error) =>
          notify({ title: `tmux-keys: ${command}`, body: String(error), level: "error" }));
      }
    });
  }

  // Remembers the previously focused space, and pane per tab.
  track() {
    const f = focused();
    if (!f) return f;
    if (f.space !== this.spaces[0]) this.spaces = [f.space, this.spaces[0]];
    const current = this.panes[f.tab]?.[0] ?? null;
    if (f.pane && f.pane !== current) this.panes[f.tab] = [f.pane, current];
    // tmux-picker lists the last used tabs first.
    const recent = shared("tmux-keys.recent") ?? [];
    if (f.tab && f.tab !== recent[0] && !checking()) setShared("tmux-keys.recent", [f.tab, ...recent.filter((id) => id !== f.tab)].slice(0, 50));
    return f;
  }

  async handle(command, cx) {
    const f = this.track();
    if (CTRL[command]) return this.navigate(f, command);
    if (SPLIT[command]) return this.split(f, ...SPLIT[command], cx);
    if (command === "last-space") {
      const previous = this.spaces[1];
      if (spaces().some((s) => s.id === previous)) run("space.select", { id: previous });
    } else if (command === "last-pane") {
      const previous = this.panes[f?.tab]?.[1];
      if (panes().some((p) => p.pane === previous)) run("pane.focus", { pane: previous });
    } else if (command === "send-prefix") {
      if (f?.terminal) run("terminal.send_key", { terminal: f.terminal, keys: "ctrl-a" });
    } else if (command === "sessionizer") {
      await this.sessionizer();
    } else if (command === "new-worktree") {
      // No command opens the worktree mod with props; this is what the + menu does.
      if (f?.space) openOverlay({ mod: "worktree", kind: "dialog", width: 460, height: 280, props: { space: f.space, folder: f.cwd ?? undefined, action: "new" } });
    }
  }

  navigate(f, direction) {
    const terminal = f?.terminal ? terminals().find((t) => t.address === f.terminal) : null;
    const program = terminal?.foreground?.name ?? "";
    // A terminal without a pane is a popup (the sessionizer's fzf): keys only.
    if (!terminal || (f.pane && !VIM.test(program))) {
      if (f?.pane) run("pane.go", { direction });
      return;
    }
    run("terminal.send_key", { terminal: f.terminal, keys: CTRL[direction] });
  }

  async split(f, direction, swap, cx) {
    if (!f?.pane) return;
    const before = new Set(panes().map((p) => p.pane));
    run("pane.split", { direction });
    for (let i = 0; i < 40; i++) {
      await new Promise((resolve) => cx.timer.after(15, resolve));
      const created = panes().find((p) => p.tab === f.tab && !before.has(p.pane));
      if (created) return run("pane.swap", { pane: created.pane, direction: swap });
    }
  }

  async sessionizer() {
    const result = await hc(["run", "--bg", "--json", "--no-parent", "--rm", "--cwd", home(), "--",
      `${home()}/.local/bin/herdr-app-sessionizer`]);
    if (result.code !== 0) throw new Error(result.stderr || result.stdout);
    const terminal = JSON.parse(result.stdout).address;
    openOverlay({
      kind: "dialog",
      width: 0.8,
      height: 0.8,
      layout: { id: "sessionizer", type: "block", content: { terminal } },
    });
  }

  render() {
    this.track();
    return div();
  }
}
