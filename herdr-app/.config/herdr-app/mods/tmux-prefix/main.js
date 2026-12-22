// tmux-style prefix mode. keys.json opens this popup on ctrl-a; the next key
// runs its binding below and the popup closes. Resize keys keep it open:
// H/J/K/L repeat for a moment (tmux bind -r), m stays until Esc. Unknown
// keys and Esc just close it. ? lists the bindings.

import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { props, run, closeOverlay, openOverlay, theme, checking } from "herdr";

const REPEAT_MS = 800;
const RESIZE = { h: "left", j: "down", k: "up", l: "right", left: "left", down: "down", up: "up", right: "right" };

// [key, what it does, command, args]. Shifted letters are written uppercase.
const BINDINGS = [
  ["ctrl-a", "send ctrl-a to the program", "tmux-keys.send-prefix"],
  ["a", "last space", "tmux-keys.last-space"],
  ["\\", "last pane", "tmux-keys.last-pane"],
  ["f", "sessionizer", "tmux-keys.sessionizer"],
  ["w", "go to a space or tab", "mod.open", { name: "tmux-picker" }],
  ["g", "go to a space or tab", "mod.open", { name: "tmux-picker" }],
  ["v", "split right", "pane.split", { direction: "right" }],
  ["-", "split down", "pane.split", { direction: "down" }],
  ["h", "focus pane left", "pane.go", { direction: "left" }],
  ["j", "focus pane down", "pane.go", { direction: "down" }],
  ["k", "focus pane up", "pane.go", { direction: "up" }],
  ["l", "focus pane right", "pane.go", { direction: "right" }],
  ["H", "resize pane left", "resize", "left"],
  ["J", "resize pane down", "resize", "down"],
  ["K", "resize pane up", "resize", "up"],
  ["L", "resize pane right", "resize", "right"],
  ["m", "resize mode (h/j/k/l, Esc to leave)", "resize-mode"],
  ["z", "zoom pane", "pane.zoom"],
  ["x", "close pane", "pane.close"],
  ["q", "close pane", "pane.close"],
  ["P", "rename pane", "pane.rename"],
  ["c", "new tab", "tab.new"],
  ["n", "next tab", "tab.next"],
  ["p", "previous tab", "tab.prev"],
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((index) => [String(index), `tab ${index}`, "tab.select", { index }]),
  ["T", "rename tab", "tab.rename"],
  ["X", "close tab", "tab.close"],
  ["N", "new space", "space.new"],
  ["G", "new worktree", "tmux-keys.new-worktree"],
  ["W", "rename space", "space.rename"],
  ["D", "close space", "space.close"],
  ["b", "toggle sidebar", "layout.toggle", { id: "sidebar" }],
  ["s", "settings", "app.settings"],
  ["d", "close the window (terminals keep running)", "window.close"],
  ["?", "this list", "help"],
];
const BY_KEY = Object.fromEntries(BINDINGS.map((binding) => [binding[0], binding]));

// The names a key press may be bound under: the character it types ("H",
// "\\", "?"; layout independent), then the chord ("ctrl-a", "escape").
function names(e) {
  const out = [];
  if (e.key_char) out.push(e.key_char);
  out.push(e.keystroke);
  const shifted = /^shift-([a-z])$/.exec(e.keystroke);
  if (shifted) out.push(shifted[1].toUpperCase());
  return out;
}

export default class TmuxPrefix extends View {
  init(_props, cx) {
    this.mode = "prefix"; // "prefix" | "repeat" | "resize"
    this.presses = 0;
    this.handle = cx.focus_handle();
    if (checking()) return;
    this.handle.focus();
  }

  close() {
    closeOverlay(props().overlay);
  }

  resize(direction, cx) {
    run("pane.resize", { direction });
    if (this.mode !== "repeat") return;
    const press = ++this.presses;
    cx.timer.after(REPEAT_MS, () => {
      if (this.mode === "repeat" && this.presses === press) this.close();
    });
  }

  key(e, cx) {
    cx.stop_propagation();
    const pressed = names(e);
    if (this.mode !== "prefix") {
      const direction = pressed.map((name) => RESIZE[name.toLowerCase()]).find(Boolean);
      if (direction) return this.resize(direction, cx);
      return this.close();
    }
    const [, , command, args] = pressed.map((name) => BY_KEY[name]).find(Boolean) ?? [];
    if (command === "resize" || command === "resize-mode") {
      this.mode = command === "resize" ? "repeat" : "resize";
      if (args) this.resize(args, cx);
      return cx.notify();
    }
    this.close();
    if (command === "help") openOverlay({ mod: "tmux-prefix", props: { help: true }, kind: "dialog", width: 460, height: 0.8 });
    else if (command) run(command, args ?? {});
  }

  render(cx) {
    const t = theme();
    if (props()?.help) return this.help(t);
    const resizing = this.mode !== "prefix";
    return h_flex()
      .id("tmux-prefix")
      .track_focus(this.handle)
      .on_key_down((e, cx) => this.key(e, cx))
      .size_full()
      .px(12)
      .gap(10)
      .items_center()
      .bg(t.popover)
      .text_size(12)
      .child(div().px(6).py(2).rounded(5).bg(t.accent).text_color(t.accent_foreground).font_semibold().child(resizing ? "resize" : "ctrl-a"))
      .child(div().flex_1().truncate().text_color(t.muted).child(resizing ? "h j k l resize · Esc done" : "press a key · ? lists them · Esc cancels"));
  }

  help(t) {
    return v_flex()
      .id("tmux-prefix-help")
      .track_focus(this.handle)
      .on_key_down((_e, cx) => { cx.stop_propagation(); this.close(); })
      .size_full()
      .min_h(0)
      .p(18)
      .gap(12)
      .bg(t.popover)
      .text_size(12)
      .child(div().text_size(15).font_semibold().text_color(t.foreground).child("ctrl-a, then"))
      .child(
        v_flex().flex_1().min_h(0).overflow_y_scrollbar().children(
          BINDINGS.map(([key, about]) =>
            h_flex().h(26).px(8).items_center()
              .child(div().w(90).flex_none().text_color(t.accent).child(key))
              .child(div().text_color(t.foreground).child(about)))));
  }
}
