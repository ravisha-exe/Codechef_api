export const homepage = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>CodeChef profile lookup</title>
<style>
  * { box-sizing: border-box }
  body { margin: 0; min-height: 100svh; display: grid; place-items: center; padding: 24px;
    background: #f6f3ee; color: #29251f; font: 1rem/1.5 system-ui, sans-serif }
  main { width: min(100%, 34rem); padding: clamp(24px, 6vw, 48px); border: 1px solid #d5cec4; background: #fffdf9; border-radius: 12px }
  h1 { font: 500 clamp(2.1rem, 6vw, 3rem)/1.1 Georgia, serif; letter-spacing: -.035em; margin: 0 0 32px }
  label { display: block; font-weight: 600; margin-bottom: 8px }
  input, button { font: inherit; padding: 12px 15px; border-radius: 6px }
  input { width: 100%; border: 1px solid #958b7e; background: white; color: inherit }
  button { margin-top: 14px; background: #61412c; color: white; font-weight: 650; border: 0; cursor: pointer }
  :focus-visible { outline: 3px solid #266e88; outline-offset: 3px }
</style></head><body><main><h1>CodeChef profile lookup</h1>
<form method="get" action="/"><label for="username">CodeChef username</label>
<input id="username" name="username" placeholder="e.g. tourist" maxlength="64" required autocapitalize="none" spellcheck="false">
<button type="submit">View stats</button></form></main></body></html>`;
