import { THEME } from './theme';

export const BUDDY_CSS = `${THEME}
:host{position:fixed;inset:0;z-index:var(--buddy-z,2147483000);pointer-events:none;--_tile:72px;--_gap:var(--buddy-offset,16px)}
:host([inline]){position:relative;inset:auto;display:inline-block;z-index:auto}
.buddy{position:absolute;right:var(--_gap);bottom:calc(var(--_gap) + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;pointer-events:auto}
:host([inline]) .buddy{position:relative;right:auto;bottom:auto}
.pet{display:block;border-radius:var(--_radius);touch-action:none;cursor:grab;filter:drop-shadow(0 5px 5px rgb(15 17 40 / .22))}
.pet:active{cursor:grabbing}
:host([inline]) .pet{cursor:pointer;touch-action:auto}
.tool{position:absolute;right:-6px;bottom:-4px;display:grid;place-items:center;width:30px;height:30px;border-radius:999px;border:1px solid var(--_border);background:var(--_bg);box-shadow:0 3px 10px rgb(15 17 40 / .18);opacity:0;transition:opacity .15s}
.buddy:hover .tool,.buddy:focus-within .tool,.tool[aria-expanded="true"]{opacity:1}
@media (hover:none){.tool{opacity:1;width:36px;height:36px}}
.bubble{position:absolute;bottom:calc(100% + 24px);right:0;width:min(14.5rem,calc(100vw - 2.5rem));animation:pop .22s cubic-bezier(.16,1,.3,1)}
.bubble.wide{width:min(16rem,calc(100vw - 2rem))}
.bubble.left{right:auto;left:0}
.bubble.below{bottom:auto;top:calc(100% + 24px)}
.bubble .frame{position:relative;filter:drop-shadow(0 10px 14px rgb(15 17 40 / .12))}
.bubble svg{position:absolute;inset:0;overflow:visible;pointer-events:none}
.bubble .text{position:relative;font-size:13px;line-height:1.35;overflow-wrap:anywhere}
.bubble.centered .text{text-align:center}
.bubble .paper,.bubble .shade,.bubble .ink,.bubble .dash,.bubble .tick{stroke:var(--_fg);stroke-opacity:.85;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
.bubble .paper{fill:var(--_bg)}
.bubble .fill{fill:var(--_bg);stroke:none}
.bubble .ink,.bubble .dash{fill:none}
.bubble .dash{stroke-width:1.3;stroke-dasharray:4 4}
.bubble .tick{stroke-width:1.5}
.bubble .shade{fill:color-mix(in srgb,var(--_fg) 14%,transparent)}
.bubble button{position:absolute;top:-8px;right:-8px;display:grid;place-items:center;width:28px;height:28px;border:1px solid var(--_border);border-radius:999px;background:var(--_bg);color:var(--_muted);opacity:.85;box-shadow:0 2px 6px rgb(15 17 40 / .14);transition:opacity .15s,color .15s}
.bubble button:hover,.bubble button:focus-visible{opacity:1;color:var(--_fg)}
.panel{position:fixed;width:min(288px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;overscroll-behavior:contain;padding:14px;border:1px solid var(--_border);border-radius:calc(var(--_radius) + 4px);background:var(--_bg);box-shadow:0 18px 44px rgb(15 17 40 / .26);pointer-events:auto;scrollbar-width:thin;animation:pop .18s cubic-bezier(.16,1,.3,1)}
.panel h2{margin:0 0 10px;font-size:15px}
.panel .tiles{max-height:208px;overflow:auto;padding:4px;margin:-4px}
.panel .group{margin-top:12px}
.panel .between{display:flex;justify-content:space-between;align-items:center;gap:12px}
.panel .between .btn{min-width:38px;padding:0}
.back{position:absolute;right:0;bottom:calc(24px + env(safe-area-inset-bottom,0px));pointer-events:auto;border-radius:999px 0 0 999px;border-right:0;box-shadow:0 6px 18px rgb(15 17 40 / .18)}
@keyframes pop{from{opacity:0;transform:translateY(6px)}}
`;
