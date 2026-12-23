// Notifications in the bottom-left corner, like the herdr TUI's
// [ui.toast.herdr] position. The app always puts a toast bottom-right and has
// no setting for it (herdrdev/herdr-app issue 419), so the layout's "toast"
// names this mod: the copy the app opens draws nothing, reopens the message as
// a frameless window in the corner and closes itself.
//
// `herdr-app do mod.open --name tmux-toast` posts a sample.

import { View, div, image } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { props, openOverlay, closeOverlay, notify, run, theme, checking, layout, settings } from "herdr";

// Window pixels, which the zoom does not scale; widths are scaled.
const MARGIN = 12;
const GAP = 8;
const SIDEBAR_WIDTH = 268;
const TIMEOUT = 6000;
const DOT = { error: "blocked", warning: "working", success: "done", info: "accent" };

// Toasts on screen, overlay id -> top edge, so a new one goes above them.
const shown = new Map();

// Fits the sidebar with a margin on both sides. Folded to a rail (under 160) or
// hidden, it has no room for text, so its default width stands in.
function toastWidth() {
  const sidebar = layout()?.children?.find((node) => node.id === "sidebar");
  const px = sidebar?.size?.px;
  const width = !sidebar?.hidden && px >= 160 ? px : SIDEBAR_WIDTH;
  return width - (2 * MARGIN) / (settings().zoom ?? 1);
}

export default class TmuxToast extends View {
  init(_props, cx) {
    if (checking()) return;
    const p = props() ?? {};
    if (p.stage === "shown") {
      cx.timer.after(p.timeout ?? TIMEOUT, () => this.dismiss(p.overlay));
    } else if (!p.stage) {
      cx.spawn(async () => {
        if (p.title || p.body) this.place({ ...p, stage: "measure" }, 0);
        else notify({ title: "Sample notification", body: "Shown by the tmux-toast mod", level: "info" });
        closeOverlay(p.overlay);
      });
    }
  }

  // Opens the toast with its bottom edge in the corner, or above the others.
  place({ overlay: _own, ...p }, height) {
    const bottom = window.viewport_size().height - MARGIN;
    let top = Math.min(bottom + GAP, ...shown.values()) - GAP - height;
    if (top < MARGIN) top = Math.max(MARGIN, bottom - height);
    const id = openOverlay({ mod: "tmux-toast", kind: "window", frame: "none", width: toastWidth(), at: { x: MARGIN, y: top }, props: p });
    if (p.stage === "shown") shown.set(id, top);
  }

  dismiss(id) {
    shown.delete(id);
    closeOverlay(id);
  }

  close() {
    shown.delete(props()?.overlay);
  }

  render() {
    const p = props() ?? {};
    if (!p.stage) return div();
    const t = theme();
    const toast = h_flex()
      .id("toast")
      .w_full()
      .min_h(48)
      .px(12)
      .py(10)
      .gap(10)
      .items_center()
      .bg(t.popover)
      .border_1()
      .border_color(t.border)
      .rounded(8)
      .child(p.icon ? image(p.icon).w(18).h(18).flex_none() : div().size(8).rounded(4).flex_none().bg(t[DOT[p.level] ?? "accent"]))
      .child(
        v_flex()
          .flex_1()
          .min_w(0)
          .child(div().child(p.title ?? "").font_semibold().text_size(13).text_color(t.foreground))
          .when(Boolean(p.body), (el) => el.child(div().child(p.body).text_size(12).text_color(t.muted))));
    // A window is placed by its top edge, so an invisible copy first finds out
    // how tall the message is.
    if (p.stage === "measure") {
      return toast.opacity(0).on_size_change((size) => {
        if (this.measured) return;
        this.measured = true;
        this.place({ ...p, stage: "shown" }, size.height);
        closeOverlay(p.overlay);
      });
    }
    return toast
      .shadow_lg()
      .cursor_pointer()
      .hover((s) => s.bg(t.hover))
      // Otherwise the press starts dragging the window.
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click(() => {
        if (p.action?.name) run(p.action.name, p.action.args ?? {});
        this.dismiss(p.overlay);
      });
  }
}
