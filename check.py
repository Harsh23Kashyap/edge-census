"""Independent banded-system reconstruction; no collector/helper imports."""
import argparse,json,math
from pathlib import Path
import numpy as np
from scipy.linalg import solve_banded
from scipy.integrate import quad
PATTERNS=[('all',list(range(8))),('I-heavy',[0,1,2,4]),('Q-heavy',[0,1,3,5]),('sparse-balanced',[0,7])]
def run(root):
    data=json.loads((root/'cases.json').read_text());assert len(data['cases'])==72;setting=0;maximum=0.;moments=0;trace_values=0;N=65536;grid=np.arange(N);band=np.zeros((2,N));band[0]=1
    for sigma in [(94,94),(94,109)]:
     for fraction in [0.,.5,.9]:
      for rho in [0.,.9,.999]:
       for pattern,motif in PATTERNS:
        row=data['cases'][setting];assert row['id']==f'case-{setting:02d}' and row['pattern']==pattern and row['rho']==rho and row['common_fraction']==fraction and (row['sigma_I_fs'],row['sigma_Q_fs'])==sigma
        assert row['potential_events']==65536 and row['potential_spacing_ps']==25.
        var=np.array(sigma,dtype=float)**2;vc=fraction*min(var);
        for cutoff in [.125,.25,.5]:
            density=lambda f:vc*(1-rho*rho)/(1+rho*rho-2*rho*math.cos(2*math.pi*f))+(sum(var)/2-vc)
            numeric=2*quad(density,0,cutoff,epsabs=1e-7,epsrel=1e-11,limit=300)[0]
            assert abs(numeric-row['spectral']['area_fs2'][str(cutoff)])<1e-5
        idx=np.array([i for i in range(N) if i%8 in motif]);gaps=idx[1:]-idx[:-1];branchvar=var[idx%2];edge=float(branchvar.sum()/len(idx));width=float((branchvar[1:]+branchvar[:-1]-2*vc*np.power(rho,gaps)).mean())
        expected={'edge_variance':edge,'equal_population_variance':float(sum(var)/2),'pulse_width_variance':width,'independence_width_variance':float((branchvar[1:]+branchvar[:-1]).mean()),'common_variance':float(vc),'selected_events':len(idx),'selected_pairs':len(gaps),'I_events':int(sum(idx%2==0)),'Q_events':int(sum(idx%2==1)),'gaps':{str(g):int(sum(gaps==g)) for g in sorted(set(map(int,gaps)))}}
        for key,v in expected.items():
            if isinstance(v,float):assert abs(row['targets'][key]-v)<1e-8,(setting,key)
            else:assert row['targets'][key]==v,(setting,key)
        assert len(row['replicates'])==32
        for rep,saved in enumerate(row['replicates']):
            seed=20261216+1000*setting+rep;assert saved['seed']==seed and saved['replicate']==rep;rng=np.random.default_rng(seed);initial=rng.normal()*math.sqrt(vc);rhs=rng.normal(size=N)*math.sqrt(vc*(1-rho**2));rhs[0]+=rho*initial;band[1,:-1]=-rho;common=solve_banded((1,0),band,rhs,check_finite=False);white=rng.normal(size=N)*np.sqrt(var[grid%2]-vc);error=common+white;selected=error[idx];difference=selected[1:]-selected[:-1]
            answers={'edge_second_moment_fs2':float(np.dot(selected,selected)/len(selected)),'edge_mean_fs':float(np.mean(selected)),'pulse_width_second_moment_fs2':float(np.dot(difference,difference)/len(difference)),'pulse_width_mean_fs':float(np.mean(difference)),'unselected_grid_second_moment_fs2':float(np.dot(error,error)/N),'common_lag1_product_fs2':float(np.dot(common[:-1],common[1:])/(N-1))}
            for key,value in answers.items():
                diff=abs(value-saved[key]);maximum=max(maximum,diff);assert diff<=1e-8,(setting,rep,key,diff);moments+=1
            for key,value in [('error_fs',error[:64]),('common_fs',common[:64]),('white_fs',white[:64])]:assert np.max(np.abs(value-np.array(saved['trace'][key])))<=1e-10;trace_values+=len(value)
            assert saved['trace']['event_index']==list(range(64))
            assert saved['trace']['selected']==[i%8 in motif for i in range(64)] and saved['trace']['branch']==['I' if i%2==0 else 'Q' for i in range(64)]
        setting+=1
    report={'passed':True,'settings':setting,'replicates':setting*32,'reconstructed_moments':moments,'saved_spectral_areas_checked':216,'trace_float_values':trace_values,'maximum_moment_difference_fs2':maximum,'independence':'No study/timing imports; reconstruct common noise by solving a banded linear system rather than IIR filtering. All masks, seeds, gaps and conditional moments independently checked.'};(root/'VALIDATION.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',default='results');run(Path(p.parse_args().out))
