import { THEME } from './theme';

// Boxes to write in have 16px letters on touch screens: iPhones zoom the page when a smaller one gets the focus.
export const BUDDY_CSS = `${THEME}
:host{position:fixed;inset:0;z-index:var(--buddy-z,2147483000);pointer-events:none;--_tile:72px;--_gap:var(--buddy-offset,16px);--_spring:linear(0, 0.071 5%, 0.246 9%, 0.46 14%, 0.665 18%, 0.828 23%, 0.94 27%, 1.005 32%, 1.035 36%, 1.042 41%, 1.036 45%, 1.026 50%, 1.015 55%, 1.007 59%, 1.002 64%, 1)}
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
.dockbtn::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 12px);left:50%;transform:translateX(calc(-50% + var(--_nudge,0px)));padding:5px 10px;border-radius:8px;background:var(--_fg);color:var(--_bg);font-size:12px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .12s}
.dockbtn:hover::after,.dockbtn:focus-visible::after{opacity:1}
.dockbtn ::slotted(:is(svg,img)){width:16px;height:auto;aspect-ratio:1;object-fit:contain}
.mage{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;pointer-events:auto}
.dialog .sheet{display:flex;flex-direction:column;width:min(42rem,100%);height:min(44rem,100%)}
.dialog .log{flex:1;min-height:0;max-height:none}
@media (max-width:480px){.mage{padding:8px}}
.mage .backdrop{position:absolute;inset:0;width:100%;background:rgb(15 23 42 / .24);cursor:default}
.sheet{position:relative;width:min(36rem,100%);overflow:hidden;border:1px solid var(--_border);border-radius:16px;background:var(--_bg);box-shadow:0 24px 64px -16px rgb(15 23 42 / .35);animation:pop .18s cubic-bezier(.16,1,.3,1)}
.bar{display:flex;align-items:center;gap:12px;padding:0 16px;border-bottom:1px solid var(--_border);color:var(--_muted)}
.bar input{flex:1;min-width:0;height:56px;border:0;outline:0;background:transparent;font-size:15px;color:var(--_fg)}
.bar input::placeholder{color:var(--_muted)}
.bar.head:focus-within{box-shadow:none}
.bar strong{flex:1;font-size:14px;color:var(--_fg)}
.buddy.searching{z-index:2}
.mage.floating{display:block;padding:0;z-index:1}
.mage.floating.front{z-index:3}
.floating .backdrop{background:transparent;backdrop-filter:none}
.floating .sheet{position:fixed;width:min(23.25rem,100%);border:1px solid var(--_border);border-radius:14px;box-shadow:0 8px 24px rgb(15 17 40 / .12);transform-origin:right bottom;animation:rise .34s var(--_spring) both}
.floating .sheet.left{transform-origin:left bottom}
.floating .bar{height:44px;gap:10px;padding:0 12px}
.floating .bar input{height:100%;font-size:14px}
.bar:focus-within{background:color-mix(in srgb,var(--_accent) 4%,transparent)}
.floating kbd,.hints kbd{display:inline-grid;place-items:center;min-width:18px;padding:2px 5px;border:1px solid var(--_border);border-radius:5px;background:var(--_surface);font-family:inherit;font-size:10.5px;font-weight:600;line-height:1;color:var(--_muted)}
#sb-results{max-height:min(60vh,320px);margin:0;padding:4px;overflow-y:auto;list-style:none;scrollbar-width:thin}
.group{padding:8px 10px 4px;font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--_muted)}
.result{display:flex;align-items:center;gap:10px;height:36px;padding:0 8px;border-radius:9px;cursor:pointer;color:var(--_fg);transition:background-color .1s}
.result[aria-selected="true"]{background:color-mix(in srgb,var(--_accent) 9%,var(--_bg))}
.glyph{display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:7px;background:var(--_surface);color:var(--_muted);transition:background-color .1s,color .1s}
.result[aria-selected="true"] .glyph,.result.ask .glyph{background:color-mix(in srgb,var(--_accent) 15%,var(--_bg));color:var(--_accent)}
.result .text{display:flex;align-items:baseline;gap:8px;flex:1;min-width:0}
.result strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13.5px;font-weight:500;color:var(--_fg)}
.result small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--_muted)}
.result mark{background:none;color:var(--_accent);font-weight:650}
.result b{font-weight:600}
.result .go{display:grid;place-items:center;color:var(--_muted)}
.result.ask{margin-top:4px}
.none{padding:18px 10px 14px;text-align:center;font-size:13px;color:var(--_muted)}
.hints{display:flex;align-items:center;gap:14px;min-height:34px;padding:0 12px;border-top:1px solid var(--_border);font-size:11px;color:var(--_muted)}
.hints span{display:inline-flex;align-items:center;gap:4px}
.docked .stack{position:fixed;display:flex;flex-direction:column;gap:6px;pointer-events:none}
.utility{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:8px;flex:none;min-height:32px;padding:0 14px;pointer-events:none}
.stack.left .utility{flex-direction:row-reverse}
.stack.perched .utility{margin-bottom:-18px}
.stack.perched.below .utility{margin:-18px 0 0}
.stack.perched .feed>.v-round:first-child{min-width:112px}
.stack.perched .feed>.v-round:first-child .text{padding-top:18px!important}
.stack.perched.below .feed>.v-round:first-child .text{padding-top:10px!important;padding-bottom:18px!important}
.utility>*{pointer-events:auto}
.feed{display:flex;flex:0 1 auto;flex-direction:column;align-items:flex-end;gap:6px;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;pointer-events:none}
.stack.left .feed{align-items:flex-start}
.stack.below .feed{flex-direction:column-reverse}
.feed>*{pointer-events:auto}
.stack.below .utility{order:2}
.earlier{display:inline-flex;align-items:center;gap:5px;flex:none;height:26px;padding:0 10px;border-radius:999px;background:var(--_surface);font-size:11.5px;font-weight:600;color:var(--_muted);transition:background-color .12s,color .12s}
.earlier:hover,.earlier:focus-visible{background:var(--_surface);color:var(--_fg)}
.stack .bubble{position:relative;inset:auto;width:auto;max-width:92%;flex:none;transform-origin:right bottom;animation:rise .34s var(--_spring) both;transition:transform .25s}
.stack.left .bubble{transform-origin:left bottom}
.stack.below .bubble{transform-origin:right top}
.stack .bubble .frame{filter:drop-shadow(0 3px 8px rgb(15 17 40 / .09))}
.stack .bubble.fresh{margin-bottom:28px}
.stack.below .bubble.fresh{margin-bottom:0;margin-top:28px}
.stack .bubble.old{transform:scale(.98)}
.stack .bubble.older{transform:scale(.96)}
.stack .bubble.old .text,.stack .bubble.older .text{color:var(--_muted)}
.stack .bubble.old .frame,.stack .bubble.older .frame{filter:none}
.stack .bubble.old .paper,.stack .bubble.older .paper,.stack .bubble.old .ink,.stack .bubble.older .ink{stroke-opacity:.45}
.stack .bubble.wide{width:auto}
.stack .bubble .text{font-size:14px;line-height:1.5;text-wrap:pretty}
.stack .bubble.v-round .text{padding:10px 15px!important}
.stack .bubble.thinking .text{padding:12px 17px!important}
.dots{display:inline-flex;align-items:center;gap:4px;height:1em;vertical-align:middle}
.dots i{width:6px;height:6px;border-radius:50%;background:var(--_muted);animation:float 1.1s ease-in-out infinite}
.dots i:nth-child(2){animation-delay:.14s}
.dots i:nth-child(3){animation-delay:.28s}
.text p,.msg p{margin:0;white-space:pre-wrap}
.text p+p,.text ul,.text ol,.text pre,.msg p+p,.msg ul,.msg ol,.msg pre{margin-top:.55em}
.text ul,.text ol,.msg ul,.msg ol{margin-bottom:0;padding-left:0;padding-inline-start:1.2em}
.text a,.msg a{color:var(--_accent);text-decoration-thickness:1px;text-underline-offset:2px}
.text code,.msg code{padding:1px 5px;border-radius:5px;background:var(--_surface);font:12.5px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace}
.text,.msg,.pill{text-align:start}
.text pre,.msg pre{direction:ltr;text-align:left;position:relative;max-width:100%;margin-bottom:0;padding:10px 34px 10px 12px;border-radius:10px;background:var(--_surface)}
.text pre code,.msg pre code{display:block;padding:0;background:none;white-space:pre;overflow-x:auto;scrollbar-width:thin}
.copy{position:absolute;top:5px;right:5px;display:grid;place-items:center;width:24px;height:24px;border-radius:6px;color:var(--_muted)}
.copy:hover,.copy:focus-visible{background:var(--_bg);color:var(--_fg)}
.pill{align-self:flex-end;flex:none;max-width:86%;padding:7px 13px;border:1.8px solid color-mix(in srgb,var(--_fg) 85%,transparent);border-radius:16px 16px 5px 16px;background:var(--_accent);color:var(--_on-accent);font-size:14px;line-height:1.4;overflow-wrap:anywhere;animation:rise .34s var(--_spring) both}
.stack.left .pill{align-self:flex-start;border-radius:16px 16px 16px 5px}
.pill.old,.pill.older{border-color:var(--_border);background:var(--_surface);color:var(--_muted)}
.chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
.chip{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border:1px solid var(--_border);border-radius:999px;background:transparent;color:var(--_muted);font-size:12px;font-weight:550;animation:rise .34s var(--_spring) both;transition:background-color .12s,border-color .12s,color .12s}
.chip:nth-child(2){animation-delay:40ms}
.chip:nth-child(3){animation-delay:80ms}
.chip:nth-child(n+4){animation-delay:120ms}
.chip:hover,.chip:focus-visible{border-color:color-mix(in srgb,var(--_accent) 40%,var(--_border));background:color-mix(in srgb,var(--_accent) 6%,transparent);color:var(--_accent)}
.chip:active{transform:scale(.97)}
.docked .composer{position:fixed;display:flex;align-items:center;gap:2px;height:44px;padding:0 6px 0 15px;border:1.8px solid color-mix(in srgb,var(--_fg) 85%,transparent);border-radius:999px;background:var(--_bg);box-shadow:0 6px 20px rgb(15 17 40 / .12);pointer-events:auto;transform-origin:right center;animation:rise .34s var(--_spring) both;transition:border-color .15s,box-shadow .15s}
.docked .composer.left{transform-origin:left center}
.composer:focus-within{border-color:var(--_fg);box-shadow:0 6px 20px rgb(15 17 40 / .12),0 0 0 3px color-mix(in srgb,var(--_accent) 12%,transparent)}
.composer input{flex:1;min-width:0;height:100%;border:0;background:transparent;outline:0;font-size:14px}
.composer input::placeholder{color:var(--_muted)}
.tools{display:flex;flex:none;gap:5px;margin-left:auto}
.stack.left .tools{margin:0 auto 0 0}
.tools .iconbtn,.earlier{border:1.8px solid color-mix(in srgb,var(--_fg) 85%,var(--_bg));background:var(--_bg);box-shadow:0 2px 6px rgb(15 17 40 / .12)}
.tools .iconbtn{width:32px;height:32px;color:var(--_fg)}
.tools svg{stroke-width:2.2;transition:transform .3s var(--_spring)}
.tools .iconbtn:hover,.tools .iconbtn:focus-visible{background:var(--_surface);color:var(--_accent)}
.tools .view:hover svg{transform:scale(1.14)}
.tools .close:hover,.tools .close:focus-visible{color:var(--_danger)}
.tools .close:hover svg{transform:rotate(90deg)}
@media (pointer:coarse){.tools .iconbtn{width:36px;height:36px}.earlier{height:32px}}
.composer .send{width:30px;height:30px;margin-left:2px;background:var(--_accent);color:var(--_on-accent)}
.composer .send:hover:not(:disabled),.composer .send:focus-visible{background:var(--_accent);filter:brightness(1.1)}
.composer .send:disabled{background:var(--_surface);color:var(--_muted);opacity:1}
.buddy.chatting .dock,.buddy.searching .dock{visibility:hidden}
@keyframes rise{from{opacity:0;transform:translateY(6px) scale(.94)}}
@keyframes float{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-4px);opacity:1}}
.log + .bar{border-top:1px solid var(--_border);border-bottom:0}
.log{display:flex;flex-direction:column;gap:8px;min-height:120px;max-height:min(50vh,360px);padding:16px;overflow-y:auto}
.msg{align-self:flex-start;max-width:85%;padding:8px 12px;border-radius:12px;background:var(--_surface);color:var(--_fg);font-size:14px;line-height:1.5;overflow-wrap:anywhere}
.msg.me{white-space:pre-wrap}
.msg.me{align-self:flex-end;background:var(--_accent);color:var(--_on-accent)}
.msg:empty::before{content:"…"}
.mage.docked{display:block;padding:0;pointer-events:none;direction:ltr}
.docked .backdrop,.docked .sheet{display:none}
.iconbtn{display:grid;place-items:center;flex:none;width:32px;height:32px;border:0;border-radius:999px;background:transparent;color:var(--_muted);cursor:pointer}
.iconbtn:hover,.iconbtn:focus-visible{background:var(--_surface);color:var(--_fg)}
.iconbtn:disabled{opacity:.5;cursor:default}
.iconbtn,.send{transition:background-color .12s,color .12s,transform .1s}
.iconbtn:active:not(:disabled){transform:scale(.9)}
.result:active{background:color-mix(in srgb,var(--_accent) 14%,var(--_bg))}
.stack,.composer{display:none}
.bubble{position:absolute;bottom:calc(100% + 24px);right:0;width:min(14.5rem,calc(100vw - 2.5rem));animation:pop .22s cubic-bezier(.16,1,.3,1)}
.bubble.wide{width:min(16rem,calc(100vw - 2rem))}
.bubble.left{right:auto;left:0}
.bubble.below{bottom:auto;top:calc(100% + 24px)}
.bubble .frame{position:relative;filter:drop-shadow(0 10px 14px rgb(15 17 40 / .12))}
.bubble .frame>svg{position:absolute;inset:0;overflow:visible;pointer-events:none}
@media (max-resolution:1.9dppx){.bubble .frame>svg>g{filter:none}}
.bubble .text{position:relative;font-size:13px;line-height:1.35;overflow-wrap:anywhere}
.bubble.centered .text{text-align:center}
.bubble .paper,.bubble .shade,.bubble .ink,.bubble .dash,.bubble .tick{stroke:var(--_fg);stroke-opacity:.85;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
.bubble .paper{fill:var(--_bg)}
.bubble .fill{fill:var(--_bg);stroke:none}
.bubble .ink,.bubble .dash{fill:none}
.bubble .dash{stroke-width:1.3;stroke-dasharray:4 4}
.bubble .tick{stroke-width:1.5}
.bubble .shade{fill:color-mix(in srgb,var(--_fg) 14%,transparent)}
.bubble .frame>button{position:absolute;top:-8px;right:-8px;display:grid;place-items:center;width:28px;height:28px;border:1px solid var(--_border);border-radius:999px;background:var(--_bg);color:var(--_muted);opacity:.85;box-shadow:0 2px 6px rgb(15 17 40 / .14);transition:opacity .15s,color .15s}
.bubble .frame>button:hover,.bubble .frame>button:focus-visible{opacity:1;color:var(--_fg)}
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
@media (pointer:coarse){.composer input,.bar input,.floating .bar input{font-size:16px}}
@keyframes pop{from{opacity:0;transform:translateY(6px)}}
`;
