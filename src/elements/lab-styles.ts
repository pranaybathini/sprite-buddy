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
textarea{display:block;width:100%;min-height:120px;padding:10px 12px;border:1px solid var(--_border);border-radius:10px;background:var(--_bg);color:inherit;font:inherit;line-height:1.5;resize:vertical;caret-color:var(--_accent)}
.field textarea{font-weight:400}
.actions{margin-top:12px}
.keys{display:grid;grid-template-columns:max-content 1fr;gap:10px 20px;align-items:center;margin:0;padding:16px 20px;border:1px solid var(--_border);border-radius:var(--_radius)}
.keys dt{display:flex;gap:4px;margin:0}
.keys dd{margin:0;color:var(--_muted)}
kbd{display:inline-block;min-width:28px;padding:2px 8px;border:1px solid var(--_border);border-bottom-width:2px;border-radius:6px;background:var(--_surface);font-family:inherit;font-size:12px;font-weight:600;line-height:1.5;text-align:center}
.empty{padding:20px;border:1px solid var(--_border);border-radius:var(--_radius)}
`;
