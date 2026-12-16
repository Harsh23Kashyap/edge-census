"""Prospectively frozen authored edge-error simulations."""
import argparse,json,math
from pathlib import Path
import numpy as np
from scipy.signal import lfilter
from timing import targets,area,PATTERNS,selected,N,REPLICATES

def collect(out):
    out.mkdir(parents=True,exist_ok=True);cases=[];index=0
    for sigma in [(94,94),(94,109)]:
     for fraction in [0.,.5,.9]:
      for rho in [0.,.9,.999]:
       for pattern in PATTERNS:
        target=targets(sigma,fraction,rho,pattern);idx=selected(pattern);variances=np.array(sigma,dtype=float)**2;vc=target['common_variance'];noise_sd=np.sqrt(variances[np.arange(N)%2]-vc)
        item={'id':f'case-{index:02d}','setting_index':index,'sigma_I_fs':sigma[0],'sigma_Q_fs':sigma[1],'common_fraction':fraction,'rho':rho,'pattern':pattern,'potential_events':N,'potential_spacing_ps':25.,'targets':target,'spectral':{'scope':'Unmasked potential-event time-average timing PSD, not Cadence pnoise','area_fs2':{str(a):area(sigma,fraction,rho,a) for a in [.125,.25,.5]}},'replicates':[]}
        for rep in range(REPLICATES):
            seed=20261216+1000*index+rep;rng=np.random.default_rng(seed);initial=rng.standard_normal()*math.sqrt(vc);innov=rng.standard_normal(N)*math.sqrt(vc*(1-rho*rho));common=lfilter([1.],[1.,-rho],innov,zi=[rho*initial])[0];white=rng.standard_normal(N)*noise_sd;error=common+white;retained=error[idx];d=np.diff(retained)
            row={'replicate':rep,'seed':seed,'edge_second_moment_fs2':float(np.mean(retained**2)),'edge_mean_fs':float(np.mean(retained)),'pulse_width_second_moment_fs2':float(np.mean(d**2)),'pulse_width_mean_fs':float(np.mean(d)),'unselected_grid_second_moment_fs2':float(np.mean(error**2)),'common_lag1_product_fs2':float(np.mean(common[:-1]*common[1:])),'trace':{'event_index':list(range(64)),'error_fs':error[:64].tolist(),'common_fs':common[:64].tolist(),'white_fs':white[:64].tolist(),'selected':np.isin(np.arange(64)%8,PATTERNS[pattern]).tolist(),'branch':['I' if n%2==0 else 'Q' for n in range(64)]}}
            item['replicates'].append(row)
        cases.append(item);print('Collected',item['id'],flush=True);index+=1
    (out/'cases.json').write_text(json.dumps({'study':'Edge Census','kind':'authored timing-error model','cases':cases},separators=(',',':'),allow_nan=False)+'\n');print('Collection terminal; no outcome summaries printed.',flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',default='results');collect(Path(p.parse_args().out))
