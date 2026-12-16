"""Authored timing-error identities; no circuit or Cadence model."""
import math
import numpy as np
PATTERNS={'all':list(range(8)),'I-heavy':[0,1,2,4],'Q-heavy':[0,1,3,5],'sparse-balanced':[0,7]}
N=65536
REPLICATES=32

def selected(pattern,n=N):
    x=np.arange(n);return x[np.isin(x%8,PATTERNS[pattern])]

def targets(sigma,common_fraction,rho,pattern):
    variance=np.array(sigma,dtype=float)**2;common=common_fraction*variance.min();indices=selected(pattern);gap=np.diff(indices);pair=variance[indices[:-1]%2]+variance[indices[1:]%2]
    independent=float(pair.mean());width=float(np.mean(pair-2*common*rho**gap))
    return {'edge_variance':float(variance[indices%2].mean()),'equal_population_variance':float(variance.mean()),'pulse_width_variance':width,'independence_width_variance':independent,'common_variance':float(common),'selected_events':len(indices),'selected_pairs':len(gap),'I_events':int(np.sum(indices%2==0)),'Q_events':int(np.sum(indices%2==1)),'gaps':{str(int(g)):int(np.sum(gap==g)) for g in np.unique(gap)}}

def area(sigma,common_fraction,rho,a):
    v=np.array(sigma,dtype=float)**2;common=common_fraction*v.min();white=v.mean()-common
    mass=1. if a==.5 else 2/math.pi*math.atan((1+rho)/(1-rho)*math.tan(math.pi*a))
    return common*mass+2*a*white
