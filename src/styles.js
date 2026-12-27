export const styles = `
:root {
  color-scheme: dark;
  --bg: #0e0f12;
  --panel: #17191e;
  --rule: #2a2d34;
  --ink: #f7f7f8;
  --muted: #acb0bd;
  --accent: #ff874c;
  font: 15px/1.5 Inter, "Segoe UI", system-ui, sans-serif;
}
* { box-sizing: border-box }
body { margin: 0; background: var(--bg); color: var(--ink); min-height: 100svh }
h1,h2,p { margin: 0 }
h1,h2,.brand,.value,strong { line-height: 1.2; font-weight: 650; letter-spacing: -.035em }
h2 { font-size: 19px; letter-spacing: -.025em }
a { color: inherit; text-decoration: none }
a:hover { color: var(--accent) }
button,input { font: inherit; color: inherit; border: 0; background: transparent }
button { cursor: pointer; font-weight: 600 }
button:disabled { opacity: .7; cursor: wait }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px }
svg { flex: none }
.wrap { width: min(1120px, 91%); margin: auto }
header { border-bottom: 1px solid var(--rule); background: #131418 }
.topbar,.identity,.meta,.actions,.section-title,.label,.value,.rank,.brand,.docs,form,form button,.actions a,.meta span {
  display: flex; align-items: center;
}
.topbar { height: 76px; gap: 32px }
.brand { gap: 10px; font-size: 22px; font-weight: 750 }
.logo {
  width: 33px; height: 33px; display: flex; align-items: flex-end; justify-content: center;
  background: var(--accent); border-radius: 9px; gap: 2.5px; padding-bottom: 8px;
}
.logo i { display: block; width: 4px; border-radius: 1px; height: 8px; background: #211710; transform: skew(-12deg) }
.logo i:nth-child(2) { height: 13px }
.logo i:last-child { height: 18px }
.docs { gap: 4px; font-weight: 550; font-size: 14px; color: #c7c9d0 }
.docs svg,.actions svg,.meta svg,td svg,.example svg { width: 16px; height: 16px }
.landing .docs,form,.actions { margin-left: auto }
form {
  width: min(38%, 350px); background: #1d2026; color: var(--muted); border: 1px solid #353841;
  border-radius: 10px; gap: 10px; padding: 4px 5px 4px 14px;
}
form:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px #ff874c18 }
form>svg { width: 18px }
input { width: 100%; min-width: 0; padding: 0; color: var(--ink); font-size: 14px }
input:focus-visible { outline: none }
input::placeholder { color: #999eac }
form button { padding: 5px; color: #e7e8ec; border-radius: 6px; background: #30343e; flex: none }
form button:hover,.actions a:hover,.ranges button:hover { color: #fff; background: #393d47 }
.stats form button span { display: none }
main { padding-bottom: 64px }
.identity { gap: 18px; padding: 36px 0 30px }
.avatar {
  display: grid; place-items: center; width: 68px; height: 68px; flex: none; border-radius: 50%;
  color: #ffb68e; background: linear-gradient(135deg,#663722,#321e19); border: 1px solid #9f5532;
  font-size: 24px; font-weight: 650; letter-spacing: -.03em;
}
.details { min-width: 0; overflow-wrap: anywhere }
h1 { font-size: clamp(24px, 2.4vw, 32px) }
.stars {
  vertical-align: middle; display: inline-block; background: #293954; color: #9dc5ff; padding: 4px 8px;
  border-radius: 7px; font-weight: 650; letter-spacing: 0; font-size: 14px; margin: -4px 0 0 4px;
}
.meta { color: var(--muted); gap: 8px 14px; flex-wrap: wrap; margin-top: 8px; font-size: 14px }
.meta span { gap: 4px }
.meta span + span::before { content: ""; width: 3px; height: 3px; margin-right: 9px; border-radius: 50%; background: #626774 }
.actions { gap: 10px }
.actions a {
  gap: 8px; font-size: 13px; font-weight: 550; color: #e0e1e6;
  padding: 10px 15px; border: 1px solid #34373e; border-radius: 9px; white-space: nowrap;
}
.actions a:last-child { background: #23252b }
.actions a:last-child:hover { background: #33363e }
.metrics,.analysis { display: grid; gap: 18px; margin-bottom: 18px }
.metrics { grid-template-columns: repeat(4, minmax(0,1fr)) }
.contest-counts { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 18px; margin-bottom: 18px }
.contest-summary { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 16px 22px }
.contest-summary span { color: var(--muted); font-size: 14px }
.contest-summary strong { font-size: 27px }
.table-panel + .table-panel { margin-top: 18px }
.panel { background: var(--panel); border: 1px solid var(--rule); border-radius: 16px; min-width: 0 }
.metric { padding: 20px 23px }
.label { font-size: 14px; gap: 10px; color: #c4c6ce; font-weight: 500 }
.orange { --tone: var(--accent) }
.gold { --tone: #ffc15e }
.mint { --tone: #61d5a9 }
.purple { --tone: #b29afa }
.label svg { color: var(--tone); width: 21px; height: 21px }
.value { gap: 12px; font-size: 34px; margin-top: 12px; font-variant-numeric: tabular-nums }
.change { display: inline-block; font-size: 13px; font-weight: 600; line-height: 1.65; letter-spacing: 0; border-radius: 6px; padding: 0 7px }
.up { color: #69e3b0; background: #183b31 }
.down { color: #ff9399; background: #41262d }
.analysis { grid-template-columns: minmax(0,2.35fr) minmax(250px,1fr) }
.history,.rankings { padding: 22px 24px }
.section-title { justify-content: space-between; min-height: 34px; gap: 12px; flex-wrap: wrap }
.ranges { display: flex; background: #101115; padding: 3px; border: 1px solid var(--rule); border-radius: 9px }
.ranges button { font-size: 12px; color: var(--muted); padding: 5px 12px; border-radius: 6px; font-weight: 550 }
.ranges [aria-pressed=true] { color: #fff; background: #393b43 }
.plot { height: 256px; position: relative; margin-top: 18px; min-width: 0 }
canvas { display: block; width: 100%; height: 100%; touch-action: pan-y }
.tip {
  position: absolute; pointer-events: none; padding: 10px 13px; border: 1px solid #42454d; border-radius: 9px;
  background: #101115fa; font-size: 12px; max-width: 210px; box-shadow: 0 3px 15px #0004; white-space: pre-line;
}
.tip::first-line { color: #ffad7b; font-weight: 650; font-size: 13px }
.empty { margin: 70px 0; text-align: center; color: var(--muted) }
.rankings { display: flex; flex-direction: column; padding-bottom: 6px }
.rankings h2 { margin: 5px 0 8px }
.rank { gap: 15px; flex: 1; color: var(--muted); font-size: 14px; padding: 14px 0 }
.rank + .rank { border-top: 1px solid var(--rule) }
.rank span { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 12px; background: #22344b; color: #83baff }
.rank:nth-child(3) span { color: #68dcbc; background: #1a3731 }
.rank:last-child span { color: #ffc56c; background: #403222 }
.rank strong { display: block; font-size: 23px; color: var(--ink); margin-top: 3px }
.table-panel { overflow: hidden }
.table-panel h2 { padding: 24px }
table { width: 100%; border-collapse: collapse; text-align: right; font-size: 14px; font-variant-numeric: tabular-nums }
th,td { padding: 14px 24px; border-top: 1px solid var(--rule) }
th { color: var(--muted); font-weight: 500; background: #1d1f25; font-size: 13px; padding-block: 11px }
th:first-child,td:first-child,th:nth-child(2),td:nth-child(2) { text-align: left }
td:first-child { width: 36%; overflow-wrap: anywhere; font-weight: 550 }
td:nth-child(2),small { color: var(--muted) }
td svg { vertical-align: middle; color: #9196a3; width: 14px; margin-left: 4px }
small, .table-panel:not(.expanded) tbody tr:nth-child(n+6) { display: none }
.more { padding: 15px; width: 100%; border-top: 1px solid var(--rule); font-size: 13px; color: var(--accent) }
.more:hover { background: #212329 }
.metric[href]:hover { border-color: #557268; color: var(--ink) }
.metric[href] .label svg:last-child { margin-left: auto; width: 16px; color: var(--muted); transform: rotate(90deg) }
.activity,.problems { margin-bottom: 18px; padding: 22px 24px; scroll-margin-top: 12px }
.subtext,.page-controls { color: var(--muted); font-size: 13px }
h2 + .subtext { margin-top: 6px }
.activity { position: relative }
.activity select,.filter,.page-controls button {
  border: 1px solid #373b44; background: #1e2128; border-radius: 8px; padding: 8px 12px;
  font: inherit; font-size: 13px; font-weight: 500; color: #e0e2e8;
}
.activity select { cursor: pointer; padding-right: 8px }
.activity-footer,.page-controls { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap }
.calendar { margin: 20px 0 14px; display: grid; row-gap: 15px }
.calendar-block {
  display: grid; grid-template-columns: 33px repeat(var(--weeks), minmax(0,1fr));
  grid-template-rows: 20px repeat(7,auto); gap: 4px; align-items: center;
  color: var(--muted); font-size: 12px; line-height: 1;
}
.calendar-block span { pointer-events: none }
.calendar button,.legend i { border-radius: 3px; background: #2a2e37; padding: 0; aspect-ratio: 1 }
.calendar button { width: 100%; border: 1px solid #ffffff06 }
.calendar button:is(:hover,:focus-visible) { outline: 1px solid #fff; outline-offset: 1px }
.legend { display: flex; align-items: center; color: var(--muted); font-size: 12px; gap: 4px }
.legend i { width: 13px }
.legend i:first-child { margin-left: 4px }
.legend i:last-child { margin-right: 4px }
.activity [data-level="1"] { background: #164d3e }
.activity [data-level="2"] { background: #21815e }
.activity [data-level="3"] { background: #34b987 }
.activity [data-level="4"] { background: #7bf3b6 }
.day-tip {
  position: absolute; z-index: 1; pointer-events: none; padding: 7px 11px; border: 1px solid #454953;
  background: #0c0e11; color: #fafafa; font-size: 12px; border-radius: 7px; box-shadow: 0 4px 12px #0006;
}
.filter { display: flex; align-items: center; gap: 8px; width: min(290px,100%); color: var(--muted) }
.filter svg { width: 17px }
.filter:focus-within { border-color: var(--accent) }
.problem-list { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); column-gap: 36px; margin: 18px 0 0; padding: 0 }
.problem-list li { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-top: 1px solid var(--rule); overflow-wrap: anywhere }
.problem-list svg { width: 17px; color: #61d5a9 }
.problem-list strong { font-size: 14px; font-weight: 550; letter-spacing: 0 }
.problem-list a { font-size: 14px; font-weight: 550; color: #91dbbd; text-decoration: underline; text-underline-offset: 3px }
.problem-list a:hover { color: #bcf9df }
#link-status { margin-block: 10px }
#retry-links { color: var(--accent); padding: 4px 0 12px }
.problem-list span { display: block; color: var(--muted); font-size: 12px; margin-top: 1px }
.page-controls { border-top: 1px solid var(--rule); padding-top: 15px }
.page-controls button:not(:disabled):hover { background: #33363e }
.page-controls button:disabled { opacity: .45; cursor: default }
.page-controls button + button { margin-left: 4px }
.landing { background: radial-gradient(ellipse 58% 48% at 50% 46%, #40231766, transparent),var(--bg) }
.landing main { display: grid; place-items: center; min-height: calc(100svh - 77px) }
.lookup { text-align: center; width: min(600px,100%); padding-block: 48px }
.lookup h1 { font-size: clamp(42px, 7vw, 76px); letter-spacing: -.065em; font-weight: 720 }
.lookup em { color: var(--accent); font-style: normal }
.lookup p { color: #bcbcc4; margin: 14px auto 32px; font-size: 17px }
.lookup form { width: 100%; padding: 7px 7px 7px 20px; border-radius: 14px; background: #1d1e23 }
.lookup input { font-size: 16px }
.lookup form>svg { width: 22px }
.lookup button { padding: 12px 20px; background: var(--accent); color: #211710; border-radius: 9px; gap: 10px }
.lookup button:hover { background: #ff9c6a }
.lookup .example,.lookup .error { font-size: 14px; margin: 20px auto 0 }
.lookup .error { color: #ff9999 }
.example a { margin-left: 6px; color: var(--accent) }
.example svg { vertical-align: middle }
@media (max-width: 870px) {
  .analysis { grid-template-columns: 1fr }
  .rankings { display: grid; grid-template-columns: repeat(3,1fr); padding: 20px }
  .rankings h2 { grid-column: 1/-1; margin-top: 0 }
  .rank { padding: 12px 0 0; gap: 10px }
  .rank + .rank { border: none }
  .identity { flex-wrap: wrap }
  .actions { margin-left: 0 }
  .metric { padding: 18px 15px }
  .metrics,.analysis { gap: 12px; margin-bottom: 12px }
  .activity,.problems { margin-bottom: 12px }
  .label { font-size: 13px; gap: 6px }
  .value { font-size: 28px }
  .topbar form { width: 45% }
}
@media (max-width: 720px) {
  .contest-counts { gap: 12px; margin-bottom: 12px }
  .contest-summary { padding: 14px; flex-direction: column; align-items: flex-start }
  .contest-summary span { font-size: 12px }
  .topbar { height: auto; gap: 16px; flex-wrap: wrap; padding: 16px 0 }
  .topbar form { width: 100%; order: 3 }
  .topbar .docs { margin-left: auto }
  .identity { padding: 24px 0; gap: 14px }
  .details { flex: 1; min-width: calc(100% - 76px) }
  .avatar { width: 56px; height: 56px; font-size: 20px }
  .meta { gap: 4px 8px; font-size: 12px; margin-top: 6px }
  .meta span + span::before { margin-right: 3px }
  .metrics { grid-template-columns: repeat(2,1fr) }
  .metric[href] { position: relative }
  .metric[href] .label svg:last-child { position: absolute; bottom: 22px; right: 15px }
  .actions { width: 100%; gap: 8px; margin-top: 4px }
  .actions a { padding: 9px 10px; justify-content: center; flex: 1 }
  .panel { border-radius: 13px }
  .history,.rankings,.table-panel h2 { padding: 16px }
  .activity,.problems { padding: 16px }
  .calendar-block { gap: 3px; grid-template-columns: 27px repeat(var(--weeks), minmax(0,1fr)); font-size: 11px }
  .calendar button { border-radius: 2px }
  .filter { width: 100% }
  .filter input { font-size: 16px }
  .problem-list { grid-template-columns: 1fr }
  .page-controls button,.activity select { font-size: 12px; padding: 7px 8px }
  .subtext,.page-controls { font-size: 12px }
  .rank { display: block; font-size: 12px }
  .rank span { width: 32px; height: 32px; margin-bottom: 8px }
  .rank strong { font-size: 19px }
  .plot { height: 218px }
  .ranges button { padding: 5px 8px }
  h2 { font-size: 17px }
  th,td { padding: 12px 8px; font-size: 12px }
  th:first-child,td:first-child { padding-left: 14px }
  th:last-child,td:last-child { padding-right: 14px }
  small { display: block; font-size: 11px; font-weight: 400; margin-top: 3px }
  td:nth-child(2),th:nth-child(2),td svg { display: none }
  .lookup p { font-size: 15px; max-width: 320px }
  .lookup button { padding: 12px }
  .lookup form { padding-left: 12px; gap: 7px }
  .lookup button span { display: none }
  .topbar input { font-size: 16px }
}
@media(max-width: 380px) {
  .value { font-size: 24px; gap: 5px }
  .metric { padding: 14px 10px }
  .label { font-size: 12px }
  .actions a { font-size: 12px; gap: 4px }
  .rank { font-size: 11px }
  .history .section-title { gap: 8px }
  .ranges button { padding-inline: 6px }
}
`;
