import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptedProblems, resolveSolved } from '../src/solved.js';

function row(code, verdict = 'accepted') {
  return '<tr><td><a href="/ROUND/problems/' + code + '">' + code +
    '</a></td><td><span title="' + verdict + '"></span></td></tr>';
}
test('merges accepted history with the profile by code and resolves whitespace in titles', async () => {
  const data = {profile:{username:'demo',total_problems_solved:2},
    contests:[{code:'ROUND'}],problems:[{contest:'Round',problems:['Good Array']}]};
  const history = '<table class="dataTable"><tbody>' +
    row('GOOD') + row('GOOD') + row('NEW') + row('FAIL','wrong answer') + '</tbody></table>';
  assert.equal(acceptedProblems(history).length,3);
  const result = await resolveSolved(data, async url => Response.json(
    url.includes('/recent/') ? {max_page:0,content:history} : {
      name:'Round',problems:{GOOD:{code:'GOOD',name:' Good Array '},NEW:{code:'NEW',name:'Extra Problem'}},
    }));
  assert.equal(result.items.length,2);
  assert.equal(result.complete,true);
  assert.deepEqual(result.items.map(p=>p.url),[
    'https://www.codechef.com/problems/GOOD','https://www.codechef.com/problems/NEW']);
});
test('keeps unresolved names visible when upstream is unavailable', async () => {
  const result = await resolveSolved({profile:{username:'demo',total_problems_solved:1},
    contests:[{code:'ROUND'}],problems:[{contest:'Round',problems:['Unknown']}]},
    async () => new Response('',{status:503}));
  assert.equal(result.complete,false);
  assert.equal(result.unresolved[0].name,'Unknown');
});
