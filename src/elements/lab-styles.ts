import { THEME } from './theme';

export const LAB_CSS = `${THEME}
:host{display:block;max-width:760px;margin-inline:auto;--_tile:144px;container-type:inline-size}
h2{margin:40px 0 12px;font-size:18px;line-height:1.3;text-wrap:balance}
p{margin:0 0 12px;max-width:68ch;color:var(--_muted);text-wrap:pretty}
.stage{display:flex;gap:32px;align-items:center;padding:24px;border:1px solid var(--_border);border-radius:calc(var(--_radius) + 10px);background:linear-gradient(to bottom,color-mix(in srgb,var(--_accent) 9%,var(--_bg)),var(--_bg))}
.stage .eyebrow{margin:0 0 2px;font-size:12px;font-weight:600;color:var(--_muted)}
.stage .view{flex:none;display:grid;place-items:center;min-width:192px;min-height:208px}
.stage h2{margin:0 0 4px;font-size:24px}
.stage .row{margin-top:12px}
@container (max-width:520px){.stage{flex-direction:column;gap:12px;text-align:center}.stage .row{justify-content:center}}
.manage{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;justify-content:center}
.manage .btn{min-height:30px;padding:0 10px;font-size:12px}
.manage .danger:hover,.manage .danger[data-armed]{border-color:var(--_danger);color:var(--_danger)}
.manage input,.field input{width:100%;min-width:0;min-height:40px;padding:0 12px;border:1px solid var(--_border);border-radius:10px;background:var(--_bg);caret-color:var(--_accent)}
.manage input{min-height:30px;font-size:12px}
.drop{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:28px 16px;border:2px dashed var(--_border);border-radius:var(--_radius);text-align:center;cursor:pointer;transition:border-color .15s,background-color .15s}
.drop:hover,.drop[data-over]{border-color:var(--_accent);background:var(--_surface)}
.drop:focus-within{outline:2px solid var(--_accent);outline-offset:2px}
.drop input{position:absolute;width:1px;height:1px;opacity:0}
.drop small{color:var(--_muted);font-size:12px}
.drop strong{overflow-wrap:anywhere}
.form{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin-top:12px}
.field{flex:1 1 220px;display:grid;gap:4px;font-weight:600;font-size:13px}
.form .btn{min-height:40px;padding:0 22px}
.note{min-height:22px;margin-top:8px;font-size:13px}
.note.error{color:var(--_danger)}
.prefs{padding:4px 20px 16px;border:1px solid var(--_border);border-radius:var(--_radius)}
.prefs .switch,.prefs .size{min-height:52px;border-bottom:1px solid var(--_border);font-size:15px}
.prefs .size{display:flex;justify-content:space-between;align-items:center}
.prefs .size .btn{min-width:44px}
.prefs>.row{margin-top:16px}
svg{flex:none}
.prefs .size>svg{color:var(--_muted);margin-right:10px}
.prefs .size>span{flex:1}
.speech{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:16px;align-items:start}
@container (max-width:620px){.speech{grid-template-columns:1fr}}
.pages,.editor{border:1px solid var(--_border);border-radius:var(--_radius);background:var(--_bg);overflow:hidden}
.editor{padding:16px}
.search{display:flex;align-items:center;gap:10px;padding:0 14px;border-bottom:1px solid var(--_border);color:var(--_muted)}
.search input{flex:1;min-width:0;height:46px;border:0;background:transparent;font-size:14px;color:var(--_fg);outline:0}
.search input::placeholder{color:var(--_muted)}
.search:focus-within{box-shadow:inset 0 -2px 0 var(--_accent)}
.pagelist{max-height:340px;margin:0;padding:6px;overflow-y:auto;list-style:none}
.option{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border-radius:10px;text-align:left;color:var(--_muted);transition:background-color .12s}
.option:hover,.option:focus-visible{background:var(--_surface)}
.option[aria-selected="true"]{background:var(--_surface);color:var(--_accent);box-shadow:inset 0 0 0 1px var(--_accent)}
.option .text{display:flex;flex-direction:column;flex:1;min-width:0}
.option strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;color:var(--_fg)}
.option small,.editor header small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--_muted)}
.pill{flex:none;padding:1px 8px;border:1px solid var(--_border);border-radius:999px;font-size:11px;font-weight:600;color:var(--_muted)}
.pill.on{border-color:var(--_accent);color:var(--_accent)}
.empty-row{padding:18px 10px;text-align:center;color:var(--_muted);font-size:13px}
.editor header{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.editor header>div{display:flex;flex-direction:column;min-width:0}
.editor h3{margin:0;font-size:16px}
.mark{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:10px;background:var(--_surface);color:var(--_accent)}
.lines{display:grid;gap:8px;margin:0;padding:0;list-style:none}
.line{display:flex;gap:8px;align-items:center}
.line input{flex:1;min-width:0;min-height:40px;padding:0 12px;border:1px solid var(--_border);border-radius:10px;background:var(--_bg);color:var(--_fg);caret-color:var(--_accent)}
.line input:focus{border-color:var(--_accent)}
.entry input:nth-child(2){flex:.8}
.iconbtn{display:grid;place-items:center;flex:none;width:36px;height:36px;border:1px solid var(--_border);border-radius:50%;color:var(--_muted);transition:border-color .15s,color .15s}
.iconbtn:hover{border-color:var(--_danger);color:var(--_danger)}
.row.between{justify-content:space-between;align-items:center;margin-top:12px}
.count{font-size:12px;color:var(--_muted)}
.btn:disabled{opacity:.5;cursor:default}
.actions{margin-top:12px}
.keys{display:grid;grid-template-columns:max-content 1fr;gap:10px 20px;align-items:center;margin:0;padding:16px 20px;border:1px solid var(--_border);border-radius:var(--_radius)}
.keys dt{display:flex;gap:4px;margin:0}
.keys dd{margin:0;color:var(--_muted)}
kbd{display:inline-block;min-width:28px;padding:2px 8px;border:1px solid var(--_border);border-bottom-width:2px;border-radius:6px;background:var(--_surface);font-family:inherit;font-size:12px;font-weight:600;line-height:1.5;text-align:center}
.empty{padding:20px;border:1px solid var(--_border);border-radius:var(--_radius)}
`;
