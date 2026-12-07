import { Link } from "@tanstack/react-router";
import { AtSign, Clock, Compass, Facebook, Instagram, Smartphone, X, Youtube, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";

import { useLang } from "@/lib/i18n";
import { QIBLAH_ENABLED } from "@/lib/waktu-solat";

/* MAQAMY contact channels. */
const WHATSAPP_NUMBER = "60186693631";
const FACEBOOK_URL = "https://www.facebook.com/people/Maqamy-Living-Concepts/61596819247001/";
const INSTAGRAM_URL = "https://www.instagram.com/maqamylivingconcepts/";
const THREADS_URL = "https://www.threads.com/@maqamylivingconcepts";
const YOUTUBE_URL = "https://www.youtube.com/@MaqamyLC";

/** WhatsApp glyph (Simple Icons, CC0). */
function WhatsAppGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

type Channel = { key: string; label: string; href: string; icon: LucideIcon | ComponentType<{ className?: string }> };

/** Floating contact button: Prayer times and Qiblah, then the social links, slide up above it. */
export function SocialDock() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { t } = useLang();
  const { pos, drag, dragHandlers, consumeDragClick, viewportHeight } = useDraggableDock(() => setOpen(false));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onPointer = (e: PointerEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onPointer); };
  }, [open]);

  const message = t("Hi MAQAMY, I'd like to know more about your collections.", "Hai MAQAMY, saya ingin tahu lebih lanjut tentang koleksi anda.");
  const channels: Channel[] = [
    { key: "whatsapp", label: "WhatsApp", href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, icon: WhatsAppGlyph },
    { key: "facebook", label: "Facebook", href: FACEBOOK_URL, icon: Facebook },
    { key: "instagram", label: "Instagram", href: INSTAGRAM_URL, icon: Instagram },
    { key: "threads", label: "Threads", href: THREADS_URL, icon: AtSign },
    { key: "youtube", label: "YouTube", href: YOUTUBE_URL, icon: Youtube },
  ];
  const tools: { to: "/waktu-solat" | "/qiblah"; label: string; icon: LucideIcon }[] = [
    { to: "/waktu-solat", label: t("Prayer times", "Waktu solat"), icon: Clock },
    { to: "/qiblah", label: t("Qiblah", "Kiblat"), icon: Compass },
  ];

  // Where the dock sits: default bottom-right, or wherever the visitor dragged it (snapped to a side).
  const centerY = drag ? drag.y : pos?.cy;
  const opensDown = centerY != null && centerY < viewportHeight / 2;
  const onLeft = drag ? drag.x < (typeof window === "undefined" ? 400 : window.innerWidth / 2) : pos?.side === "left";
  const placement: { className: string; style: React.CSSProperties } = centerY == null
    ? { className: "bottom-5 right-5 sm:bottom-8 sm:right-8", style: {} }
    : {
        className: "",
        style: {
          top: centerY - BUTTON / 2,
          ...(drag ? { left: drag.x - BUTTON / 2 } : onLeft ? { left: EDGE } : { right: EDGE }),
          transition: drag ? "none" : "left 0.25s ease, right 0.25s ease, top 0.25s ease",
        },
      };

  // Fan the icons out in two arcs, towards the middle of the screen.
  const items = [...tools.map((tool) => ({ kind: "tool" as const, ...tool })), ...channels.map((c) => ({ kind: "link" as const, ...c }))];
  const fan = fanOffsets(items.length, onLeft ? 1 : -1, opensDown ? 1 : -1);

  return (
    <div ref={root} className={`fixed z-50 size-14 ${placement.className}`} style={placement.style}>
      {/* Soft frosted disc behind the fan, so the icons read as one piece. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 size-[420px] rounded-full bg-brand-forest/15 ring-1 ring-brand-gold/20 backdrop-blur-[3px] transition-all duration-500 ease-out ${open ? "opacity-100" : "opacity-0"}`}
        style={{ transform: `translate(-50%, -50%) scale(${open ? 1 : 0.2})` }}
      />
      <ul id="maqamy-social-links" aria-hidden={!open} className="absolute left-1/2 top-1/2">
        {items.map((item, i) => {
          const Icon = item.icon;
          const disabled = item.kind === "tool" && item.to === "/qiblah" && !QIBLAH_ENABLED;
          const circle = disabled
            ? "bg-brand-forest text-brand-gold-soft/40"
            : item.kind === "tool"
              ? "bg-brand-gold text-brand-forest"
              : "bg-brand-forest text-brand-gold-soft";
          const face = (
            <span className={`relative flex size-11 items-center justify-center rounded-full ${circle} ring-1 ring-brand-gold/50 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.45)] ${disabled ? "" : "group-hover:scale-105"}`}>
              <Icon className="size-5" />
              {disabled ? <span aria-hidden="true" className="absolute h-0.5 w-8 rotate-45 rounded-full bg-brand-gold-soft/80" /> : null}
            </span>
          );
          const [dx, dy] = fan[i]!;
          return (
            <li
              key={item.kind === "tool" ? item.to : item.key}
              style={{
                transform: open ? `translate(calc(${dx}px - 50%), calc(${dy}px - 50%)) scale(1)` : "translate(-50%, -50%) scale(0.4)",
                transitionDelay: open ? `${i * 35}ms` : "0ms",
              }}
              className={`absolute left-0 top-0 transition-all duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
            >
              {disabled ? (
                <span role="img" aria-label={`${item.label} — ${t("coming soon", "akan datang")}`} title={t("Coming soon", "Akan datang")} className="flex cursor-not-allowed">{face}</span>
              ) : item.kind === "tool" ? (
                <Link to={item.to} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} aria-label={item.label} title={item.label} className="group flex">{face}</Link>
              ) : (
                <a href={item.href} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} aria-label={item.label} title={item.label} className="group flex">{face}</a>
              )}
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="maqamy-social-links"
        aria-label={open ? t("Close contact links", "Tutup pautan hubungan") : t("Contact MAQAMY", "Hubungi MAQAMY")}
        onClick={() => { if (consumeDragClick()) return; setOpen((v) => !v); }}
        {...dragHandlers}
        title={t("Tap to open · drag to move", "Ketik untuk buka · seret untuk alih")}
        className="relative flex size-14 touch-none select-none items-center justify-center rounded-full bg-brand-forest text-brand-gold-soft ring-1 ring-brand-gold/50 shadow-[0_10px_30px_-8px_rgb(0_0_0/0.45)] hover:scale-105"
      >
        <span className={`transition-transform duration-300 ${open ? "rotate-90" : ""}`}>{open ? <X className="size-6" /> : <Smartphone className="size-6" />}</span>
      </button>
    </div>
  );
}

/* ---------- Draggable dock ---------- */

const BUTTON = 56; // main button size (px)
const EDGE = 20; // gap from the screen edge once snapped (px)
const POS_KEY = "maqamy-dock-pos";
type DockPos = { side: "left" | "right"; cy: number };

/**
 * Lets the visitor drag the contact button up/down and to either side; on
 * release it snaps to the nearest edge and the position is remembered on this
 * device. A tap (no real movement) still opens the menu.
 */
function useDraggableDock(onDragStart: () => void) {
  const [pos, setPos] = useState<DockPos | null>(null);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [viewportHeight, setViewportHeight] = useState(800);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const moved = useRef(false);
  const suppressClick = useRef(false);

  const clampY = useCallback((y: number, vh: number) => Math.min(Math.max(y, EDGE + BUTTON / 2 + 8), vh - EDGE - BUTTON / 2 - 8), []);

  useEffect(() => {
    const update = () => setViewportHeight(window.innerHeight);
    update();
    try {
      const saved = JSON.parse(window.localStorage.getItem(POS_KEY) ?? "null") as DockPos | null;
      if (saved && (saved.side === "left" || saved.side === "right") && typeof saved.cy === "number") setPos({ side: saved.side, cy: clampY(saved.cy, window.innerHeight) });
    } catch { /* ignore */ }
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [clampY]);

  const dragHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
      moved.current = false;
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    },
    onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!start.current || start.current.id !== e.pointerId) return;
      if (!moved.current && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) < 8) return;
      if (!moved.current) { moved.current = true; onDragStart(); }
      setDrag({ x: e.clientX, y: clampY(e.clientY, window.innerHeight) });
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!start.current) return;
      if (moved.current) {
        const next: DockPos = { side: e.clientX < window.innerWidth / 2 ? "left" : "right", cy: clampY(e.clientY, window.innerHeight) };
        setPos(next);
        try { window.localStorage.setItem(POS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
        suppressClick.current = true;
      }
      setDrag(null);
      start.current = null;
    },
    onPointerCancel: () => { setDrag(null); start.current = null; },
  };

  /** True (once) right after a drag, so the release doesn't also toggle the menu. */
  const consumeDragClick = () => { const was = suppressClick.current; suppressClick.current = false; return was; };

  return { pos, drag, dragHandlers, consumeDragClick, viewportHeight };
}

/**
 * Positions (dx, dy from the button centre) for a quarter-circle fan: the
 * first 3 icons on an inner arc, the rest on an outer arc. hx/vy point
 * towards the middle of the screen (+1 right/down, -1 left/up).
 */
function fanOffsets(count: number, hx: 1 | -1, vy: 1 | -1): [number, number][] {
  const inner = Math.min(3, count);
  const rings: { r: number; n: number }[] = [{ r: 92, n: inner }, { r: 170, n: count - inner }];
  const out: [number, number][] = [];
  for (const { r, n } of rings) {
    for (let k = 0; k < n; k++) {
      // Spread evenly between 8° and 82° from the vertical, so icons clear the screen edges.
      const deg = n === 1 ? 45 : n === 3 ? 10 + 35 * k : 8 + (74 * k) / (n - 1);
      const a = (deg * Math.PI) / 180;
      out.push([Math.round(hx * r * Math.sin(a)), Math.round(vy * r * Math.cos(a))]);
    }
  }
  return out;
}
