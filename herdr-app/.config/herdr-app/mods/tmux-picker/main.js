// "Go to" without the mouse: every open tab on one line, found by its space or
// by the title the tab bar shows. Replaces the shipped picker, which shows an
// unnamed tab as "1" and does not search titles (herdr-app issues 1679, 1930).
//
//   type                    filter; words in any order, "ff" finds featureforge
//   ctrl-j/k, ctrl-n/p, ↓/↑, tab    move
//   enter                   go
//   ctrl-w, ctrl-u          delete a word, everything
//   esc                     close
//
// It reads keys itself: a text field would keep some of these (ctrl-k).
// tmux-keys records the last used tabs, which come first.

import { View, div, svg } from "gpui-kit";
import { v_flex, h_flex, ScrollHandle } from "gpui-base";
import { spaces, panes, shared, props, run, closeOverlay, theme, checking } from "herdr";
import { tabRows, search, edit } from "./rows.js";

const MOVE = {
  down: 1, "ctrl-j": 1, "ctrl-n": 1, tab: 1,
  up: -1, "ctrl-k": -1, "ctrl-p": -1, "shift-tab": -1,
};
const NOTE = { blocked: "needs you", done: "finished" };

export default class TmuxPicker extends View {
  init(_props, cx) {
    this.query = "";
    this.selected = null; // tab id, so a list that changes keeps the selection
    this.scroll = ScrollHandle.new();
    this.handle = cx.focus_handle();
    if (checking()) return;
    this.handle.focus();
    // The ctrl-a popup closing just after this opens can take the keyboard.
    for (const ms of [50, 600]) cx.timer.after(ms, () => this.handle.focus());
  }

  rows() {
    return search(tabRows(spaces(), panes(), shared("tmux-keys.recent") ?? []), this.query);
  }

  close() {
    closeOverlay(props().overlay);
  }

  go(row) {
    if (!row) return;
    this.close();
    run("tab.select", { id: row.id });
  }

  key(e, cx) {
    const rows = this.rows();
    const at = Math.max(0, rows.findIndex((row) => row.id === this.selected));
    const query = edit(this.query, e);
    if (e.keystroke === "escape") this.close();
    else if (e.keystroke === "enter") this.go(rows[at]);
    else if (MOVE[e.keystroke]) {
      if (!rows.length) return cx.stop_propagation();
      const next = (at + MOVE[e.keystroke] + rows.length) % rows.length;
      this.selected = rows[next].id;
      this.scroll.scroll_to_item(next);
    } else if (query !== null) {
      this.query = query;
      this.selected = null;
      this.scroll.scroll_to_item(0);
    } else return; // cmd-p and the like keep working
    cx.stop_propagation();
    cx.notify();
  }

  mark(t, status) {
    if (status === "working") return svg("mods/workspace-chrome/spinner.svg").size(12).flex_none().text_color(t.working).spin(900);
    return div().w(12).flex_none().text_color(t[status] ?? t.dim).child(status === "idle" ? "○" : status ? "●" : "·");
  }

  row(t, row, on) {
    return h_flex()
      .id(`tab-${row.id}`)
      .h(32)
      .flex_none()
      .px(10)
      .gap(10)
      .items_center()
      .rounded(7)
      .cursor_pointer()
      .when(on, (el) => el.bg(t.selected))
      .hover((s) => s.bg(t.selected))
      .on_click(() => this.go(row))
      .child(this.mark(t, row.status))
      .child(div().flex_none().font_semibold().text_color(on ? t.accent : t.foreground).child(row.machine ? `${row.machine}/${row.space}` : row.space))
      .child(div().flex_1().min_w(0).truncate().text_color(t.muted).child(row.label))
      .child(div().flex_none().max_w(180).truncate().text_size(11)
        .text_color(NOTE[row.status] ? t[row.status] : t.dim)
        .child(NOTE[row.status] ?? (row.here ? "here" : row.branch ?? "")));
  }

  render() {
    const t = theme();
    const rows = this.rows();
    const at = Math.max(0, rows.findIndex((row) => row.id === this.selected));
    return v_flex()
      .id("tmux-picker")
      .track_focus(this.handle)
      .on_key_down((e, cx) => this.key(e, cx))
      .w_full()
      .min_h(0)
      .p(12)
      .gap(8)
      .bg(t.popover)
      .text_size(13)
      .child(
        h_flex().h(34).flex_none().px(10).gap(8).items_center().rounded(8).border_1().border_color(t.accent).bg(t.background)
          .child(svg("mods/workspace-chrome/search.svg").size(14).flex_none().text_color(t.dim))
          .child(
            h_flex().flex_1().min_w(0).items_center()
              .when(Boolean(this.query), (el) => el.child(div().text_color(t.foreground).child(this.query.replaceAll(" ", "\u00a0"))))
              .child(div().w(2).h(16).flex_none().bg(t.accent))
              .when(!this.query, (el) => el.child(div().pl(4).text_color(t.dim).child("Space or title…"))))
          .child(div().flex_none().text_size(11).text_color(t.dim).child("ctrl-j/k move · enter go")))
      .child(rows.length
        ? v_flex().id("tmux-picker-list").max_h(480).min_h(0).overflow_y_scroll().track_scroll(this.scroll)
          .children(rows.map((row, i) => this.row(t, row, i === at)))
        : div().px(10).py(8).text_color(t.dim).child("No open tab matches. ctrl-a f searches your repos."));
  }
}
