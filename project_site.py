from pathlib import Path
import json
source=json.loads(Path('results/cases.json').read_text());summary=json.loads(Path('results/summary.json').read_text());cases=[]
for item in source['cases']:
    projected={k:v for k,v in item.items() if k!='replicates'};projected['replicates']=item['replicates'][:4];cases.append(projected)
Path('site/study.json').write_text(json.dumps({'cases':cases,'summary':summary,'projection':'First4fixedreplicatetraces per setting; aggregate statistics use all32replicates.'},separators=(',',':'),allow_nan=False)+'\n')
