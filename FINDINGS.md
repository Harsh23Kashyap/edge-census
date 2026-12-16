# Edge Census — frozen authored timing-error study

A useful extension is to make the observed edge population and temporal covariance visible alongside a scalar integrated RMS. This is a measurement-accounting diagnostic inspired by Tyagi/Razavi2026, not a new theorem, unknown-parameter estimator or circuit improvement. The source's Cadence/TSMC results were not reproduced.

## Main finding

Across the72prospectively fixed authored settings, equal-population edge-variance predictions have mean absolute relative error2.337983% against pooled Monte Carlo moments. Accounting for selected I/Q exposure reduces this to0.548604%. These are descriptive averages over authored settings, not an effect estimate for physical clocks. Equal94/94fs marginals and equal-population masks remain controls; they are not excluded because the conventional calculation is already correct there.

For observed pulse-width-error second moments, the independence-only calculation has mean absolute relative error109.854054%, versus0.139908% when common temporal covariance and the actual gaps between selected events are included. The large relative discrepancy can occur when correlated motion cancels in differences. These calculations receive the known model variances/covariance; their advantage is assumption accounting, not learning unknown hardware parameters.

The selected default case69 was defined by the interface's fixed unequal/I-heavy/high-common/high-correlation controls. Its analytical selected edge RMS97.965555fs differs from equal-population101.776716fs. Analytical pulse-width RMS57.632693fs differs from independence-only138.544384fs. Pooled empirical equivalents are97.463361fs and57.556988fs. Its Monte Carlo intervals include both analytical targets. First64events are illustrative only and do not determine full-run performance.

## Study and uncertainty

Two marginal RMS pairs94/94and94/109fs, three common-variance fractions0/.5/.9, three AR1 correlations0/.9/.999 and four deterministic8-event masks yield72settings. Each has32independent stationary runs,65536potentialevents:150994944generatedevents total. Masks are independent of noise and preserve skipped-edge timing gaps. The nominal94/109fs values are borrowed transparently from the paper's example, not fitted to source waveforms or measured silicon.

Each setting's mean moments have10000-replicate bootstrap intervals across its32independent runs.67/72edge targets and68/72pulse-width targets fall within their respective intervals. All misses remain visible. These are Monte Carlo uncertainty intervals at fixed authored settings; no hardware/population95%claim. The primary across-setting average has no inferential CI.

The normalized discrete time-average PSD is a separate unmasked-grid diagnostic. Full first-zone integration preserves average marginal variance; partial bands omit power. For unequal I/Q noise, alternating white variance makes the process cyclostationary; the plotted time-average PSD is not a full cyclic spectrum. It is also not a Cadence pnoise profile and cannot be assigned the source's integration limits without a matching sampling model.

## Validation

Independent quadrature verifies54unique spectral integrals; known-vector Parseval and72dense covariance checks pass. Independent saved-output validation imports neither collector nor helper: it reconstructs common noise by solving a banded linear system rather than IIR filtering. All2304runs/13824moments/442368saved timing values, all masks/seeds/gaps and216saved spectral areas pass. Max independent moment difference1.6370904631912708e-11fs². A fresh local run matches all456984floating values exactly; discrete evidence is exact. Cloud validation is recorded separately after execution.

No source netlist, PDK, BER, eye-opening, transistor power, physical beam or real traffic result is claimed. The model uses directly defined timing errors to avoid silently guessing the printed paper's phase-PSD normalization and impulse-shift conventions. See PAPER_NOTES.md for reading scope and formula cautions.
