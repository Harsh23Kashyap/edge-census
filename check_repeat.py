from pathlib import Path
import json,os,numpy as np
maximum=0.;values=0
def compare(a,b,path='root'):
 global maximum,values
 if isinstance(a,dict):
  assert isinstance(b,dict) and set(a)==set(b),path
  for k in a:compare(a[k],b[k],path+'/'+k)
 elif isinstance(a,list):
  assert isinstance(b,list) and len(a)==len(b),path
  for i,(x,y) in enumerate(zip(a,b)):compare(x,y,path+'/'+str(i))
 elif isinstance(a,float):
  delta=abs(a-b);maximum=max(maximum,delta);values+=1;tolerance=1e-10 if any(k in path for k in ['/error_fs/','/common_fs/','/white_fs/']) else 1e-8;assert delta<=tolerance,(path,delta)
 else:assert type(a)==type(b) and a==b,path
compare(json.loads(Path('results/cases.json').read_text()),json.loads(Path('repeat/cases.json').read_text()))
report={'passed':True,'settings':72,'runs':2304,'float_values':values,'maximum_absolute_difference':maximum,'moment_absolute_tolerance_fs2':1e-8,'trace_absolute_tolerance_fs':1e-10,'discrete':'exact','execution_context':'GitHub Actions' if os.environ.get('GITHUB_ACTIONS') else 'local'}
Path('REPRODUCTION.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
