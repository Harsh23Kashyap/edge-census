import json,math
from pathlib import Path
import numpy as np
from scipy.integrate import quad
from timing import targets,area,PATTERNS,selected
maximum=0.;cases=0
for sigma in [(94,94),(94,109)]:
 for fraction in [0,.5,.9]:
  for rho in [0,.9,.999]:
   v=np.array(sigma,dtype=float)**2;common=fraction*v.min();white=v.mean()-common
   for cutoff in [.125,.25,.5]:
    f=lambda x:common*(1-rho*rho)/(1+rho*rho-2*rho*math.cos(2*math.pi*x))+white
    numerical=2*quad(f,0,cutoff,epsabs=1e-7,epsrel=1e-11,limit=300)[0];difference=abs(numerical-area(sigma,fraction,rho,cutoff));maximum=max(maximum,difference);assert difference<1e-5,(sigma,fraction,rho,cutoff,difference);cases+=1
   for pattern in PATTERNS:
    idx=selected(pattern,32);diagonal=v[idx%2];cov=common*rho**np.abs(idx[:,None]-idx[None,:]);np.fill_diagonal(cov,diagonal)
    width=np.mean(np.diag(cov)[:-1]+np.diag(cov)[1:]-2*np.diag(cov,1));gaps=np.diff(idx);direct=np.mean(v[idx[:-1]%2]+v[idx[1:]%2]-2*common*rho**gaps);assert abs(width-direct)<1e-9
x=np.arange(32,dtype=float)-15.5;fft=np.fft.fft(x);assert abs(np.mean(x*x)-np.sum(abs(fft)**2)/len(x)**2)<1e-10
report={'passed':True,'spectral_integrals':cases,'maximum_area_difference_fs2':maximum,'gap_covariance_dense_checks':72,'parseval_known_vector':True,'scope':'Authored timing-error model, not circuit validation'}
Path('PREFLIGHT.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
