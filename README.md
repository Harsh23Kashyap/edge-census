# Edge Census

An interactive timing-error desk for inspecting which I/Q edges are measured, which transitions are skipped, and how common noise changes pulse-width error. It extends the measurement-population question in Tyagi and Razavi's phase-noise integration work using an authored, fully specified stochastic model.

Across 72 fixed settings, accounting for selected edge populations reduces mean edge-variance error from 2.34% to 0.55%. Common-noise covariance also separates edge RMS from pulse-width RMS. These are known-model accounting checks, not a new circuit or measured-silicon improvement. All controls, Monte Carlo interval misses and scope limits remain visible.

- [Findings](FINDINGS.md)
- [Prospective protocol](PROTOCOL.md)
- [Complete paper-reading notes](PAPER_NOTES.md)
- [Live inspector](https://harsh23kashyap.github.io/edge-census/)

## Reproduce

Python 3.12+ and Node for the JavaScript syntax check. The requirements file pins the dependencies. The study needs no Cadence licence, PDK or network data download. Use a disposable checkout for the reproduction sequence because it rewrites the saved summary and site projection.

```sh
python -m pip install -r requirements.txt
python preflight.py
OPENBLAS_NUM_THREADS=1 python check.py
python analyse.py
python study.py --out repeat
OPENBLAS_NUM_THREADS=1 python check.py --out repeat
python check_repeat.py
python project_site.py
python check_projection.py
node --check site/app.mjs
python scripts/build_site.py
python -m http.server 8000 --directory _site
```

To inspect only the saved release, build `_site` with `scripts/build_site.py`, then run the final HTTP server command. The browser runs on saved evidence and includes the first four fixed trace prefixes per setting, with aggregate statistics from all 32 runs. Save review notes locally or export JSON with source, parameters, selected run and uncertainty. No data is submitted by the review controls.

## Sources and rights

Kshitiz Tyagi and Behzad Razavi, [Phase Noise Integration Limits for Jitter Estimation in Wireline Transmitters](https://www.seas.ucla.edu/brweb/papers/Conferences/KT_BR_ISCAS 2026.pdf), ISCAS 2026. Yu Zhao and Behzad Razavi, [Phase Noise Integration Limits for Jitter Calculation](https://www.seas.ucla.edu/brweb/papers/Conferences/YZ_ISCAS_22.pdf), ISCAS 2022. Papers are linked, not redistributed. All timing trajectories here are authored simulations; source circuit numbers are labeled separately. Original implementation is MIT licensed.
