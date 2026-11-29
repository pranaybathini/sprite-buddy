/**
 * Colours and controls shared by both elements. Sites theme them with --buddy-* properties.
 * `theme="light"` or `theme="dark"` pins a scheme, otherwise the page's own scheme is followed (see scheme.ts).
 */
const palette = (c: [string, string, string, string, string, string, string, string]) =>
  `--_bg:var(--buddy-bg,${c[0]});--_surface:var(--buddy-surface,${c[1]});--_fg:var(--buddy-fg,${c[2]});--_muted:var(--buddy-muted,${c[3]});--_border:var(--buddy-border,${c[4]});--_accent:var(--buddy-accent,${c[5]});--_on-accent:var(--buddy-on-accent,${c[6]});--_danger:var(--buddy-danger,${c[7]});`;

const LIGHT =
  palette(['#ffffff', '#f3f4f8', '#17182b', '#555873', '#d9dbe6', '#4338ca', '#ffffff', '#b42318']) +
  'color-scheme:light;';
const DARK =
  palette(['#17182b', '#22243c', '#eef0fb', '#aeb2d0', '#383b5c', '#a5b4fc', '#17182b', '#ffa198']) +
  'color-scheme:dark;';

export const THEME = `
:host{${LIGHT}--_radius:var(--buddy-radius,14px);font-family:var(--buddy-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);font-size:14px;line-height:1.45;color:var(--_fg);-webkit-text-size-adjust:100%;text-align:left;letter-spacing:normal}
:host([data-scheme="dark"]){${DARK}}
:host([theme="light"]){${LIGHT}}
:host([theme="dark"]){${DARK}}
:host([hidden]),[hidden]{display:none!important}
*,*::before,*::after{box-sizing:border-box}
button,input,textarea{font:inherit;color:inherit;margin:0;letter-spacing:inherit}
button{cursor:pointer;background:none;border:0;padding:0}
button:disabled{cursor:not-allowed;opacity:.45}
:focus-visible{outline:2px solid var(--_accent);outline-offset:2px}
::selection{background:var(--_accent);color:var(--_on-accent)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 14px;border:1px solid var(--_border);border-radius:999px;background:var(--_bg);font-weight:600;font-size:13px;text-decoration:none;color:var(--_fg);transition:background-color .15s,border-color .15s}
.btn:hover:not(:disabled){border-color:var(--_accent);background:var(--_surface)}
.btn[aria-pressed="true"],.btn[aria-pressed="true"]:hover:not(:disabled){background:var(--_accent);border-color:var(--_accent);color:var(--_on-accent)}
.btn kbd{margin-left:2px;padding:0 6px;border:1px solid var(--_border);border-radius:5px;background:var(--_surface);font-size:11px;font-weight:600;line-height:1.6;color:var(--_muted)}
.btn.primary{background:var(--_accent);border-color:var(--_accent);color:var(--_on-accent)}
.btn.primary:hover:not(:disabled){background:var(--_accent);filter:brightness(1.08)}
.row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--_tile),1fr));gap:8px;margin:0;padding:0;list-style:none}
.tile{display:flex;flex-direction:column;align-items:center;gap:4px;width:100%;min-width:0;padding:8px 4px;border:1px solid var(--_border);border-radius:var(--_radius);transition:background-color .15s,border-color .15s}
.tile:hover{background:var(--_surface);border-color:var(--_accent)}
.tile[aria-pressed="true"]{border-color:var(--_accent);box-shadow:inset 0 0 0 1px var(--_accent);background:var(--_surface)}
.tile .name{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:600}
.switch{display:flex;width:100%;align-items:center;justify-content:space-between;gap:16px;min-height:40px;text-align:left}
.switch>svg{color:var(--_muted);margin-right:-6px}
.switch>span{flex:1}
.switch::after{content:"";flex:none;width:34px;height:20px;border-radius:999px;background:radial-gradient(circle at 10px 10px,var(--_bg) 7px,transparent 7.5px) var(--_muted);transition:background-color .18s,background-position .18s}
.switch[aria-checked="true"]::after{background:radial-gradient(circle at 24px 10px,var(--_bg) 7px,transparent 7.5px) var(--_accent)}
@media (forced-colors:active){.switch::after{border:1px solid CanvasText;forced-color-adjust:none}.btn[aria-pressed="true"],.tile[aria-pressed="true"]{outline:2px solid Highlight}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}
`;
