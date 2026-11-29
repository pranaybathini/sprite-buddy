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
.bubble{position:absolute;bottom:calc(100% + 10px);right:0;width:max-content;max-width:min(230px,calc(100vw - 32px));padding:10px 34px 10px 14px;border:1px solid var(--_border);border-radius:var(--_radius);background:var(--_bg);box-shadow:0 8px 24px rgb(15 17 40 / .16);font-size:13px;overflow-wrap:anywhere;animation:pop .22s cubic-bezier(.16,1,.3,1)}
.bubble.left{right:auto;left:0}
.bubble.below{bottom:auto;top:calc(100% + 10px)}
.bubble button{position:absolute;top:5px;right:5px;display:grid;place-items:center;width:26px;height:26px;border-radius:999px;color:var(--_muted)}
.bubble button:hover{background:var(--_surface);color:var(--_fg)}
.panel{position:fixed;width:min(288px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;overscroll-behavior:contain;padding:14px;border:1px solid var(--_border);border-radius:calc(var(--_radius) + 4px);background:var(--_bg);box-shadow:0 18px 44px rgb(15 17 40 / .26);pointer-events:auto;scrollbar-width:thin;animation:pop .18s cubic-bezier(.16,1,.3,1)}
.panel h2{margin:0 0 10px;font-size:15px}
.panel .tiles{max-height:208px;overflow:auto;padding:4px;margin:-4px}
.panel .group{margin-top:12px}
.panel .between{display:flex;justify-content:space-between;align-items:center;gap:12px}
.panel .between .btn{min-width:38px;padding:0}
.back{position:absolute;right:0;bottom:calc(24px + env(safe-area-inset-bottom,0px));pointer-events:auto;border-radius:999px 0 0 999px;border-right:0;box-shadow:0 6px 18px rgb(15 17 40 / .18)}
@keyframes pop{from{opacity:0;transform:translateY(6px)}}
`;
