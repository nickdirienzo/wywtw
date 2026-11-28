// The pacing table: node sim/pace.mjs
// Every town's own sim on seeds 11–14 (minutes to its milestone, and the longest wait between
// purchases), then the whole coast on seeds 7–9 with what each arrangement paid. Run it before and
// after a balance change and compare.
import { runTanglewake } from './tanglewake.mjs';
import { runScrap } from './tinspar.mjs';
import { runPolish } from './pearlwick.mjs';
import { runSink } from './cove.mjs';
import { runCampaign } from './campaign.mjs';

const m = s => (s / 60).toFixed(1);
for (const [n, f] of [['tanglewake', runTanglewake], ['tinspar', runScrap], ['pearlwick', runPolish], ['cove', runSink]]) {
  const row = [];
  for (const seed of [11, 12, 13, 14]) {
    const r = f({ seed });
    row.push(`${m(r.played)}${r.S.ended ? '' : '!'} (max wait ${Math.round(r.gaps[r.gaps.length - 1])}s)`);
  }
  console.log(n.padEnd(11), row.join(' | '));
}
for (const seed of [7, 8, 9]) {
  const c = runCampaign({ seed, towns: 5 });
  console.log(`coast, seed ${seed}: lowmarsh ${m(c.tLow)} · tanglewake ${m(c.tTangle)} · `
    + Object.entries(c.further).map(([k, f]) => `${k} ${m(f.played)}`).join(' · ') + ` · total ${m(c.total)}`);
  console.log('   arrangements paid: ' + Object.entries(c.W.links).map(([k, v]) => `${k} $${Math.round(v.paid || 0).toLocaleString('en')}`).join(', '));
}
