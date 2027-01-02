const $=id=>document.getElementById(id),fmt=(x,d=2)=>Number(x).toFixed(d),percent=x=>fmt(100*x,1)+'%';let data,item,summary,rep,position=0,band=.5,timer=null,noteKey=null;
function stop(){if(timer)clearInterval(timer);timer=null;if($('play'))$('play').textContent='Play once';}
function select(){stop();position=0;item=data.cases.find(c=>c.sigma_Q_fs===($('sigma').value==='equal'?94:109)&&c.pattern===$('pattern').value&&c.common_fraction===Number($('common').value)&&c.rho===Number($('rho').value));summary=data.summary.cases.find(c=>c.id===item.id);rep=item.replicates[Number($('replicate').value)];render();}
function render(){
 const trace=rep.trace,values=trace.error_fs,limit=Math.max(25,...values.map(Math.abs))*1.12,X=n=>65+675*n/63,Y=x=>175-125*x/limit;
 let marks='';for(const level of [-limit,0,limit])marks+=`<line x1="65" x2="740" y1="${Y(level)}" y2="${Y(level)}" stroke="#506159"/><text x="55" y="${Y(level)+4}" text-anchor="end" font-size="12" fill="#c0cbbf">${fmt(level,0)}</text>`;
 values.forEach((error,i)=>{const selected=trace.selected[i],color=selected?(trace.branch[i]==='I'?'#d3f28f':'#c5a7eb'):'#78867b';marks+=`<line x1="${X(i)}" x2="${X(i)}" y1="175" y2="${Y(error)}" stroke="${color}" stroke-width="${selected?2:1}" opacity="${selected?1:.45}"/><circle cx="${X(i)}" cy="${Y(error)}" r="${selected?3:1.5}" fill="${color}"/>`;});
 $('trace').innerHTML=`<title id="trace-title">Saved authored timing-error events</title><desc id="trace-description">${item.pattern}, run ${rep.replicate}. Selected I edges are lime; Q edges violet. Event ${position} has ${fmt(values[position],3)} femtoseconds timing error and ${trace.selected[position]?'is selected':'is not selected'}. First 64 events are illustrative.</desc>${marks}<line x1="${X(position)}" x2="${X(position)}" y1="35" y2="305" stroke="#ffffff" stroke-width="1" stroke-dasharray="4 4"/><text x="65" y="22" fill="#c0cbbf" font-size="13">Timing displacement (fs)</text><text x="65" y="332" fill="#c0cbbf" font-size="12">0</text><text x="740" y="332" fill="#c0cbbf" font-size="12" text-anchor="end">Potential event 63 / 1,575 ps</text>`;
 $('trace-scale').textContent=`Vertical extent: −${fmt(limit,0)} to +${fmt(limit,0)} fs`;
 $('trace-caption').textContent='Each selected mark is an observed transition in the authored mask. Grey marks are potential events that were skipped; their time still passes.';$('position').value=position;$('clock').textContent=position;
 let previous=-1;for(let i=position-1;i>=0;i--)if(trace.selected[i]){previous=i;break;}
 let status=`Event ${position}, path ${trace.branch[position]}, ${fmt(values[position],3)} fs: ${trace.selected[position]?'selected transition':'unselected potential event'}.`;
 if(trace.selected[position]&&previous>=0)status+=` Previous selected edge: ${previous}; gap ${position-previous} ×25 ps. Pulse-width error ${fmt(values[position]-values[previous],3)} fs.`;
 $('event-status').textContent=status;
 const t=item.targets,weighted=Math.sqrt(t.edge_variance),equal=Math.sqrt(t.equal_population_variance),width=Math.sqrt(t.pulse_width_variance),independent=Math.sqrt(t.independence_width_variance);
 $('metrics').innerHTML=`<div class="measure"><strong>Selected I / Q population</strong><span class="value">${t.I_events.toLocaleString()} / ${t.Q_events.toLocaleString()}</span><span class="small">${t.selected_events.toLocaleString()} retained edges; ${item.potential_events.toLocaleString()} potential events per run</span></div><div class="measure"><strong>Population-aware edge RMS</strong><span class="value">${fmt(weighted)} fs</span><span class="small">Equal-weight control ${fmt(equal)} fs; model second-moment equivalents</span></div><div class="measure"><strong>Covariance-aware pulse-width RMS</strong><span class="value">${fmt(width)} fs</span><span class="small">Independence-only control ${fmt(independent)} fs</span></div><p class="small">Consecutive selected gap counts: ${Object.entries(t.gaps).map(([gap,n])=>`${gap} events: ${n.toLocaleString()}`).join('; ')}.</p>`;
 $('case-label').textContent=`${item.id} / run ${rep.replicate} / seed ${rep.seed}`;
 const key=item.id+':'+rep.replicate;if(noteKey!==key){try{$('review').value=localStorage.getItem('edge-census:'+key)||'';$('note-status').textContent='';}catch{$('note-status').textContent='Local storage unavailable. Export a copy instead.';}noteKey=key;}
 aggregate();spectrum();
}
function aggregate(){
 const t=item.targets,rows=[['Equal-population edge control',Math.sqrt(t.equal_population_variance),'#b9c5b8'],['Selected-population edge',Math.sqrt(t.edge_variance),'#d3f28f'],['Empirical selected edge',Math.sqrt(summary.empirical_edge_second_moment),'#7ecbb1'],['Independence pulse-width control',Math.sqrt(t.independence_width_variance),'#b9c5b8'],['Covariance-aware pulse width',Math.sqrt(t.pulse_width_variance),'#c5a7eb'],['Empirical pulse width',Math.sqrt(summary.empirical_width_second_moment),'#a99ddc']];
 $('aggregate-text').textContent=`${item.pattern}; I ${item.sigma_I_fs} fs, Q ${item.sigma_Q_fs} fs; common fraction ${percent(item.common_fraction)}, correlation ${item.rho}. Empirical second moments average all32independent runs. The plotted RMS is the square root of that pooled moment, not an average of run RMS values.`.replace('all32independent','all 32 independent');
 const max=Math.max(...rows.map(r=>r[1]));let svg='<title id="comparison-title">Edge and pulse-width RMS equivalents</title><desc id="comparison-description">Six labeled controls and empirical values. Exact values are in the accompanying table.</desc>';
 rows.forEach((r,i)=>{const y=32+i*39;svg+=`<text x="10" y="${y}" fill="#e3e9df" font-size="13">${r[0]}</text><rect x="300" y="${y-14}" width="${370*r[1]/max}" height="18" fill="${r[2]}"/><text x="705" y="${y}" fill="#e3e9df" font-size="13">${fmt(r[1])} fs</text>`;});svg+='<text x="300" y="286" fill="#c0cbbf" font-size="12">RMS equivalent, zero baseline</text>';$('comparison').innerHTML=svg;
 $('comparison-phone').replaceChildren(...rows.map(([name,value,color])=>{
  const row=document.createElement('li');
  const label=document.createElement('span');
  label.textContent=name;
  const result=document.createElement('strong');
  result.textContent=`${fmt(value)} fs`;
  const track=document.createElement('span');
  track.className='rms-track';
  track.setAttribute('aria-hidden','true');
  const bar=document.createElement('span');
  bar.style.width=`${100*value/max}%`;
  bar.style.backgroundColor=color;
  track.append(bar);
  row.append(label,result,track);
  return row;
 }));
 $('table').innerHTML='<table><caption>Saved analytical and empirical values for this setting</caption><thead><tr><th>Quantity</th><th>RMS equivalent</th><th>Second moment</th></tr></thead><tbody>'+rows.map(r=>`<tr><th>${r[0]}</th><td>${fmt(r[1],6)} fs</td><td>${fmt(r[1]**2,6)} fs²</td></tr>`).join('')+'</tbody></table>';
 $('uncertainty').textContent=`Monte Carlo bootstrap95%intervals for the mean second moment: edge [${summary.edge_bootstrap95.map(x=>fmt(x)).join(', ')}] fs²; pulse width [${summary.width_bootstrap95.map(x=>fmt(x)).join(', ')}] fs². Model edge target ${summary.edge_target_in_interval?'inside':'outside'} its interval; pulse-width target ${summary.width_target_in_interval?'inside':'outside'}. Across72settings, ${data.summary.secondary.edge_target_in_mc_intervals} edge and ${data.summary.secondary.width_target_in_mc_intervals} width targets fall inside; misses are retained.`.replace('bootstrap95%intervals','bootstrap 95% intervals').replace('Across72settings','Across 72 settings');
}
function spectrum(){
 const vc=item.targets.common_variance,vwhite=item.targets.equal_population_variance-vc,rho=item.rho;let points=[];for(let i=0;i<=250;i++){let f=10**(-6+i/250*(Math.log10(.5)+6));let p=vc*(1-rho*rho)/(1+rho*rho-2*rho*Math.cos(2*Math.PI*f))+vwhite;points.push([f,p]);}
 const low=Math.min(...points.map(p=>p[1]))*.8,high=Math.max(...points.map(p=>p[1]))*1.2,X=f=>70+700*(Math.log10(f)+6)/(Math.log10(.5)+6),Y=p=>245-200*(Math.log10(p)-Math.log10(low))/(Math.log10(high)-Math.log10(low));
 const cutoff=X(band);let path=points.map(([f,p],i)=>`${i?'L':'M'}${X(f)},${Y(p)}`).join(' ');
 $('spectrum').innerHTML=`<title id="spectrum-title">Authored time-average timing-error PSD</title><desc id="spectrum-description">Positive half of a symmetric two-sided PSD; log frequency and density axes. Selected symmetric integration band extends to ${band} cycles per potential event. The text reports full two-sided area.</desc><rect x="70" y="35" width="${cutoff-70}" height="210" fill="#d3f28f" fill-opacity=".13"/><path d="${path}" fill="none" stroke="#d3f28f" stroke-width="3"/><line x1="${cutoff}" x2="${cutoff}" y1="35" y2="245" stroke="#c5a7eb" stroke-dasharray="5 4"/><text x="70" y="22" fill="#c0cbbf" font-size="12">Density fs² / (cycles/event), log scale</text><text x="70" y="267" fill="#c0cbbf" font-size="12">10⁻⁶</text><text x="770" y="267" fill="#c0cbbf" font-size="12" text-anchor="end">0.5 cycles / potential event</text><text x="60" y="50" fill="#c0cbbf" font-size="11" text-anchor="end">${high.toExponential(1)}</text><text x="60" y="245" fill="#c0cbbf" font-size="11" text-anchor="end">${low.toExponential(1)}</text>`;
 const included=item.spectral.area_fs2[String(band)],total=item.targets.equal_population_variance;
 $('spectrum-scale').textContent=`Vertical extent: ${low.toExponential(1)} to ${high.toExponential(1)}`;
 $('spectrum-caption').textContent='Only the positive half is drawn. The calculation accounts for both halves. White path noise alternates in variance; this is its time-average spectrum, not a full cyclic-spectrum representation.';
 $('spectral-value').textContent=`Symmetric area: ${fmt(included)} fs² of ${fmt(total)} fs² (${percent(included/total)} retained); ${fmt(total-included)} fs² omitted. RMS equivalent ${fmt(Math.sqrt(included))} fs. This is the unmasked grid, not the selected-edge population.`;
 document.querySelectorAll('[data-band]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.band)===band)));
}
function act(action){
 if(action==='retry'){load(true);return;}if(!item)return;
 if(action==='play'){if(timer){stop();return;}if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('note-status').textContent='Reduced motion enabled. Use Step to inspect events.';return;}if(position===63)position=0;$('play').textContent='Pause';timer=setInterval(()=>{position++;render();if(position===63)stop();},90);}
 if(action==='step'){stop();position=Math.min(63,position+1);render();}
 if(action==='reset'){stop();position=0;render();}
 if(action==='save'){try{localStorage.setItem('edge-census:'+noteKey,$('review').value);$('note-status').textContent='Review saved on this browser.';}catch{$('note-status').textContent='Storage failed. Export a copy instead.';}}
 if(action==='clear'){try{localStorage.removeItem('edge-census:'+noteKey);$('review').value='';$('note-status').textContent='Saved note cleared.';}catch{$('note-status').textContent='Storage is unavailable.';}}
 if(action==='export'){const report={project:'Edge Census',setting:item.id,parameters:{sigma_I_fs:item.sigma_I_fs,sigma_Q_fs:item.sigma_Q_fs,common_fraction:item.common_fraction,rho:item.rho,pattern:item.pattern},targets:item.targets,selected_run:rep,summary,event:position,integration_band:band,note:$('review').value,limitations:data.summary.limitations,source:'https://www.seas.ucla.edu/brweb/papers/Conferences/KT_BR_ISCAS2026.pdf'};let url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)+'\n'],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='edge-census-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);$('note-status').textContent='Review exported as JSON.';}
}
document.addEventListener('click',e=>{let action=e.target.closest('[data-action]');if(action)act(action.dataset.action);let b=e.target.closest('[data-band]');if(b){band=Number(b.dataset.band);spectrum();}});
document.addEventListener('change',e=>{if(['sigma','pattern','common','rho','replicate'].includes(e.target.id))select();});document.addEventListener('input',e=>{if(e.target.id==='position'){stop();position=Number(e.target.value);render();}});document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();}).observe($('desk'));matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',stop);
function resumeAfterRetry(retry) {
  if (document.activeElement !== retry) return;
  const title = document.querySelector('h1');
  title.tabIndex = -1;
  title.focus();
}
async function load(retrying = false) {
 const retry = document.querySelector('[data-action="retry"]');
 if (retry.getAttribute('aria-disabled') === 'true') return;
 if (retrying) retry.setAttribute('aria-disabled', 'true');
 $('loading').hidden=false;if(!retrying)$('error').hidden=true;$('loaded').hidden=true;try{const r=await fetch('study.json',{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);data=await r.json();if(data.cases.length!==72)throw Error('Incomplete study');$('loaded').hidden=false;select();$('validation-text').textContent='Independent validation reconstructs all 2,304 runs using a banded linear-system solve rather than the collector’s IIR filter, checks 13,824 moments, 442,368 saved trace values, every seed/mask/gap and conditional identity. Independent quadrature checks 54 spectral integrals. Fresh local and cloud reproductions are recorded separately in the repository.';resumeAfterRetry(retry);$('error').hidden=true;}catch{$('error').hidden=false;}finally{$('loading').hidden=true;retry.removeAttribute('aria-disabled');}}
load();
