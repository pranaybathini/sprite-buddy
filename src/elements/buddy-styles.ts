import { THEME } from './theme';

export const BUDDY_CSS = `${THEME}
:host{position:fixed;inset:0;z-index:var(--buddy-z,2147483000);pointer-events:none;--_tile:72px;--_gap:var(--buddy-offset,16px)}
:host([inline]){position:relative;inset:auto;display:inline-block;z-index:auto}
.buddy{position:absolute;right:var(--_gap);bottom:calc(var(--_gap) + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;pointer-events:auto}
:host([inline]) .buddy{position:relative;right:auto;bottom:auto}
.pet{display:block;border-radius:var(--_radius);touch-action:none;cursor:grab;filter:drop-shadow(0 5px 5px rgb(15 17 40 / .22))}
.pet:active{cursor:grabbing}
:host([inline]) .pet{cursor:pointer;touch-action:auto}
.dock{display:flex;margin-top:6px;padding:3px;border:1px solid var(--_border);border-radius:999px;background:color-mix(in srgb,var(--_bg) 92%,var(--_surface));box-shadow:0 4px 12px rgb(15 17 40 / .12);opacity:0;transition:opacity .15s}
.buddy:hover .dock,.buddy:focus-within .dock,.dock:has([aria-expanded="true"]){opacity:1}
@media (hover:none){.dock{opacity:1}}
.dockbtn{cursor:pointer;text-decoration:none;position:relative;display:grid;place-items:center;width:30px;height:30px;border-radius:999px;color:var(--_muted);transition:background-color .15s,color .15s}
.dockbtn:hover,.dockbtn:focus-visible,.dockbtn[aria-expanded="true"]{background:var(--_surface);color:var(--_fg)}
.dockbtn::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 12px);left:50%;transform:translateX(-50%);padding:5px 10px;border-radius:8px;background:var(--_fg);color:var(--_bg);font-size:12px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .12s}
.dockbtn:hover::after,.dockbtn:focus-visible::after{opacity:1}
.mage{position:fixed;inset:0;display:flex;align-items:flex-start;justify-content:center;padding:14vh 16px 0;pointer-events:auto}
.mage .backdrop{position:absolute;inset:0;width:100%;background:rgb(15 23 42 / .4);backdrop-filter:blur(2px);cursor:default}
.sheet{position:relative;width:min(36rem,100%);overflow:hidden;border:1px solid var(--_border);border-radius:16px;background:var(--_bg);box-shadow:0 24px 64px -16px rgb(15 23 42 / .35);animation:pop .18s cubic-bezier(.16,1,.3,1)}
.bar{display:flex;align-items:center;gap:12px;padding:0 16px;border-bottom:1px solid var(--_border);color:var(--_muted)}
.bar:focus-within{box-shadow:inset 0 -2px 0 var(--_accent)}
.bar input{flex:1;min-width:0;height:56px;border:0;outline:0;background:transparent;font-size:15px;color:var(--_fg)}
.bar input::placeholder{color:var(--_muted)}
#sb-results{max-height:min(60vh,440px);margin:0;padding:8px;overflow-y:auto;list-style:none}
.result{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:10px;cursor:pointer;color:var(--_muted)}
.result[aria-selected="true"]{background:var(--_surface);color:var(--_accent)}
.result .text{display:flex;flex-direction:column;flex:1;min-width:0}
.result strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;color:var(--_fg)}
.result small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--_muted)}
.none{padding:36px 12px;text-align:center;color:var(--_muted)}
.hints{display:flex;flex-wrap:wrap;gap:6px 16px;padding:10px 16px;border-top:1px solid var(--_border);font-size:11px;color:var(--_muted)}
.hints span{display:inline-flex;align-items:center;gap:4px}
.hints .grow{margin-left:auto}
.bar.head:focus-within{box-shadow:none}
.bar strong{flex:1;font-size:14px;color:var(--_fg)}
.log + .bar{border-top:1px solid var(--_border);border-bottom:0}
.log{display:flex;flex-direction:column;gap:8px;min-height:120px;max-height:min(50vh,360px);padding:16px;overflow-y:auto}
.msg{align-self:flex-start;max-width:85%;padding:8px 12px;border-radius:12px;background:var(--_surface);color:var(--_fg);font-size:14px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
.msg.me{align-self:flex-end;background:var(--_accent);color:var(--_bg)}
.msg:empty::before{content:"…"}
.mage.docked{display:block;padding:0;pointer-events:none}
.docked .backdrop{display:none}
.docked .sheet{position:fixed;display:flex;flex-direction:column;width:min(22rem,calc(100vw - 16px));pointer-events:auto;box-shadow:0 18px 44px rgb(15 17 40 / .26)}
.docked .log{flex:1 1 auto;min-height:0}
.iconbtn{display:grid;place-items:center;flex:none;width:32px;height:32px;border:0;border-radius:999px;background:transparent;color:var(--_muted);cursor:pointer}
.iconbtn:hover,.iconbtn:focus-visible{background:var(--_surface);color:var(--_fg)}
.iconbtn:disabled{opacity:.5;cursor:default}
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
.panel .hero{display:flex;align-items:center;gap:14px;padding:10px 12px;border-radius:14px;background:var(--_surface)}
.panel .hero div{display:flex;flex-direction:column;min-width:0}
.panel .hero strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}
.panel .hero span{font-size:13px;color:var(--_muted)}
.panel .labrow{display:flex;align-items:center;gap:12px;margin-top:8px;padding:9px 8px;border-radius:10px;font-weight:500;text-decoration:none;color:var(--_fg)}
.panel .labrow:hover,.panel .labrow:focus-visible{background:var(--_surface)}
.panel .labrow>span{flex:1}
.panel .labrow small{font-size:13px;color:var(--_muted)}
.panel section{margin-top:14px}
.panel h3{margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--_muted)}
.panel .head{display:flex;align-items:center;justify-content:space-between;min-height:30px}
.panel .head h3{margin:0}
.panel .pager{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--_muted)}
.panel .step{width:30px;min-height:30px;padding:0}
.panel .tiles{grid-template-columns:repeat(3,minmax(0,1fr))}
.panel .tile{border-color:transparent;padding:8px 2px}
.panel .tile:hover{border-color:var(--_border)}
.panel .tile[aria-pressed="true"]{border-color:var(--_accent)}
.panel .between{display:flex;justify-content:space-between;align-items:center;gap:12px}
.panel .between .btn{min-width:38px;padding:0}
.panel .actions{display:flex;flex-direction:column;margin-top:12px;padding-top:8px;border-top:1px solid var(--_border)}
.panel .actions .btn{justify-content:flex-start;gap:12px;width:100%;min-height:40px;padding:0 8px;border:0;border-radius:10px;background:none;font-size:14px;font-weight:500}
.panel .actions .btn:hover:not(:disabled){background:var(--_surface)}
.panel .actions .btn kbd{margin-left:auto;border:0;background:none;font-family:ui-monospace,monospace}
.back{position:absolute;right:0;bottom:calc(24px + env(safe-area-inset-bottom,0px));pointer-events:auto;border-radius:999px 0 0 999px;border-right:0;box-shadow:0 6px 18px rgb(15 17 40 / .18)}
@keyframes pop{from{opacity:0;transform:translateY(6px)}}
`;
