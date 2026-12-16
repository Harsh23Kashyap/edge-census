# Behzad Razavi — reading ledger

## Role and contact exclusion

Official UCLA Samueli profile https://samueli.ucla.edu/people/behzad-razavi/ lists Professor in Electrical and Computer Engineering, razavi@ee.ucla.edu. Source checked 16 December 2026. Normalized name/email have no match in owner-supplied original294 or prior204 campaign records; sources/identity-clearance.json records authority hashes. This is clearance against those records, not a Gmail search or proof of no other contact. No outreach sent. Lab howtoapply.html contains a coming-soon image rather than application instructions; no admissions/advising availability inferred.

## Primary paper: complete reading

Kshitiz Tyagi and Behzad Razavi, *Phase Noise Integration Limits for Jitter Estimation in Wireline Transmitters*, ISCAS2026, DOI10.1109/ISCAS66217.2026.11563056. Official author lab conf.html links https://www.seas.ucla.edu/brweb/papers/Conferences/KT_BR_ISCAS2026.pdf . All5pages/333layoutlines, all7figures,4tables and6references read. The large page1 whitespace needed a second bounded read of lines85–185 to recover the initially truncated middle. Figure rasters pages1–4 inspected; final page5 is references only. Copyright/IEEE licensed-copy notice retained privately; paper is not for redistribution.

The paper distinguishes continuous phase fluctuations from the sampled phase-error spectrum and voltage spectrum. Both clock edges imply sampling at2fCK; a sampled phase-error spectrum integrates over±fCK. A rising-edge-only profile has a different aliasing spectrum and integrates over±fCK/2. One must not merely widen the integration range of an already one-edge-sampled periodic spectrum, which double-counts aliases.

A2:1MUX with fixed data follows its clock. Removing transitions using random data preserves RMS under the assumed independent equal-distribution edge jitter. A direct4:1MUX has alternating edges from I and Q clocks; common oscillator noise primarily moves pulse positions, whereas branch noise changes pulse widths. The physical output can be frequency-doubled, but Cadence jitter analysis may still use a10GHz pss fundamental. Measurement mode and selected edge population matter.

Source uses10GHz clock,10MHz low-pass common noise plus added white floors, and TSMC28nm Cadence pss/pnoise/transient noise. Source predictions I94fs,Q109fs, equal-occupancy RMS101.8fs; TableIII timeaverage at20GHz gives105fs. Single-edge rising94fs/falling109fs at5GHz; the larger integration settings produce160/178fs and267/289fs because those are not the matching bands. TableI clock timeaverage71/94fs at5/10GHz; jitter95/164fs. TableII MUX71/94fs vs93/161fs; transient random-NRZ98fs. TableIV divider timeaverage70/93fs at2.5/5GHz vsjitter93/133fs. These are source results, not our simulations.

### Formula cautions

The printed Eq3 impulse shifts appear to differ by TCK/2 despite the quadrature diagram's interleaving at TCK/4; do not silently implement a coincident event train and claim circuit fidelity. Eq4's phase-to-time prefactor and SI/SQ normalizations need explicit definitions before a numerical port; the prose and TableIII describe an equal-population mean square. Our planned extension should define timing error directly in femtoseconds and derive its covariance, rather than assume phase PSD normalizations from ambiguous symbols. No claim of a source error is established without author clarification.

## Background paper: complete reading

Yu Zhao and Behzad Razavi, *Phase Noise Integration Limits for Jitter Calculation*, ISCAS2022, pp1005–1008. Official source https://www.seas.ucla.edu/brweb/papers/Conferences/YZ_ISCAS_22.pdf . All4pages/298layoutlines,7figures,TableI and6references read; all4page rasters inspected.

Eq2 aliases the continuous spectrum by2fCK for both-edge sampling; Eq3 states conservation of total area over the first sampled Nyquist zone. Eq4 converts phase variance to timing RMS by1/(2pi fCK). Divider both-edge and one-edge spectra have corresponding±fCK/2 and±fCK/4 bands relative to the input clock. Spectrum-analyzer voltage PSD requires separate treatment, unlike phase-error PSD; source removes ideal-carrier peaks. No harmonics need be summed for the phase-quantity derivation, but voltage-spectrum replicas do require attention. Source simulations10GHz carrier and LPF10/100/1000MHz give theoretical28.21/89.21/282.1fs, with/without-divider circuit results near these. No Cadence netlist or licensed PDK has been obtained/run here.

## Proposed extension — not collected or frozen

Investigate what a single integrated RMS number hides when direct4:1MUX paths have unequal jitter and the data selects unequal I/Q edge populations. Separate pooled edge jitter from adjacent observed pulse-width error, including common-noise temporal correlation and skipped transitions. Use the paper's94/109fs only as transparent nominal authored parameters, not extracted silicon truth. Conventional equal-population RMS and independence-only pulse-width estimates are controls; an event-population/covariance-aware calculation is a standard identity, not a new theorem.

Potential test: independently simulate common AR(1) timing error plus independent path noise; compare closed-form conditional variance and exact transition masks against held-out runs. Vary data occupancy, correlation and common-noise fraction prospectively. Include both correct and deliberately mismatched measurement bands using a normalized discrete PSD; explicitly distinguish that authored diagnostic from Cadence pnoise. Useful application: an edge-ledger/jitter-budget desk with event replay, I/Q source population, edge RMS versus pulse-width RMS, source measurement-mode guidance and exportable analysis. No BER/eye-opening/CMOS power or hardware improvement claim. A full protocol, collector, input/seed freeze and independent oracle are still required before collection.
