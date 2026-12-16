from pathlib import Path
import json
original=json.loads(Path('results/cases.json').read_text())['cases'];projection=json.loads(Path('site/study.json').read_text());assert projection['summary']==json.loads(Path('results/summary.json').read_text())
for a,b in zip(original,projection['cases']):
 for k in a:assert b[k]==(a[k][:4] if k=='replicates' else a[k]),(a['id'],k)
assert len(original)==len(projection['cases'])==72
print('All72settings,288fixedtraces and full32-replicate summaries match first evidence.')
