# Elyndor performance comparison

Alpha 1.67 and the performance preview used Chrome with an NVIDIA GeForce RTX 4080 and balanced graphics. The desktop viewport was 1280 × 720 at 1×. The portrait phone viewport was 390 × 844 at 3× with touch enabled. The phone measurements use the desktop GPU.

Each cold-title measurement starts with a fresh browser context serving the same local asset files. It includes asset reads, image decoding, world construction, and graphics preparation. POIs were visited for the first time in the same sequence in both builds. Travel timings include both fades and the first drawable destination frame. FPS samples count submitted game frames over four seconds. p95 is the frame interval below which 95% of sampled intervals fell.

## Gameplay sweep before the final reflection shader change

| Measurement | Desktop before | Desktop after | Phone before | Phone after |
|---|---:|---:|---:|---:|
| Title ready, fresh browser context | 41.27 s | 36.73 s | 33.74 s | 27.76 s |
| Title response bodies | 82.89 MB | 78.37 MB | 43.92 MB | 39.40 MB |
| Title requests | 239 | 224 | 239 | 224 |
| Brookstead idle FPS | 13.0 | 42.9 | 25.2 | 26.5 |
| Brookstead idle p95 frame interval | 86.6 ms | 37.2 ms | 45.5 ms | 67.8 ms |
| Brookstead walking FPS | 9.3 | 41.3 | 24.2 | 1.1 |
| Brookstead walking p95 frame interval | 365.9 ms | 41.0 ms | 53.7 ms | 2428.2 ms |
| Valenne overworld idle FPS | 69.8 | 55.7 | 62.1 | 3.8 |
| Valenne overworld idle p95 frame interval | 20.6 ms | 32.7 ms | 31.1 ms | 1631.9 ms |
| Brookstead idle mirror passes per frame | 5.10 | 0.47 | 3.03 | 0.45 |
| Median first POI entry | 8.72 s | 6.47 s | 7.23 s | 9.68 s |
| Slowest first POI entry | 29.82 s | 20.50 s | 26.87 s | 17.10 s |

## Every POI

| First entry | Desktop before | Desktop after | Phone before | Phone after |
|---|---:|---:|---:|---:|
| Brookstead | 15.83 s | 11.47 s | 15.35 s | 13.35 s |
| Fern Hollow | 21.09 s | 20.50 s | 18.28 s | 17.10 s |
| Fern Hollow remnant | 8.90 s | 8.20 s | 7.23 s | 7.03 s |
| Highmere | 29.82 s | 14.30 s | 26.87 s | 15.97 s |
| Alderbridge | 16.86 s | 13.08 s | 14.88 s | 15.69 s |
| Alderbridge patrol route | 9.65 s | 10.34 s | 7.73 s | 8.13 s |
| Alderbridge remnant | 5.63 s | 4.84 s | 5.27 s | 9.25 s |
| Royal relief station | 8.03 s | 6.47 s | 7.23 s | 9.68 s |
| Nearby network site | 8.72 s | 4.98 s | 6.62 s | 12.39 s |
| Northern Pass | 4.01 s | 3.43 s | 4.45 s | 6.60 s |
| Fern Hollow Elder Light | 7.28 s | 6.08 s | 5.80 s | 9.94 s |
| Alderbridge Elder Light | 5.65 s | 3.81 s | 3.96 s | 7.36 s |
| Station Elder Light terrace | 4.80 s | 4.86 s | 4.18 s | 5.31 s |
| Network clearing Â· Elder Light | 5.36 s | 4.05 s | 5.24 s | 5.43 s |
| Valenne coastal harbor | 15.74 s | 14.20 s | 14.55 s | 14.31 s |

## Additional routes

| Measurement | Desktop before | Desktop after | Phone before | Phone after |
|---|---:|---:|---:|---:|
| Valenne overworld | 11.69 s | 17.86 s | 20.61 s | 34.71 s |
| Brookstead after touring all 15 POIs | 7.84 s | 14.79 s | 15.72 s | 36.18 s |
| The Lantern Inn | 2.08 s | 2.09 s | 1.83 s | 2.56 s |

Warm return to Fern Hollow in 0.62 s on the desktop viewport.

Warm return to Brookstead in 0.78 s on the desktop viewport.

## Focused portrait comparison

| Measurement | Alpha 1.67 | Performance preview |
|---|---:|---:|
| Title ready | 39.97 s | 30.41 s |
| Brookstead idle FPS | 19.4 | 51.6 |
| Brookstead walking FPS | 21.1 | 39.0 |

The longer portrait sweep saw a large walking stall. The focused run submitted frames continuously and linked zero new shader programs during the walking sample.

## Final build follow-up

The reflection camera now clips at the waterline in its projection, which avoids compiling a second material shader when that clipping is available. Windows reported all 32 CPU threads busy during the phone follow-up. Total entry and FPS numbers in this run reflect that load.

| Measurement | Desktop | Phone |
|---|---:|---:|
| Title ready | 149.17 s | 81.98 s |
| Brookstead idle FPS | 23.5 | 19.8 |
| Brookstead walking FPS | 23.4 | 11.8 |
| Valenne overworld idle FPS | 26.4 | 20.9 |

| POI | Desktop | Phone |
|---|---:|---:|
| Brookstead | 53.35 s | 23.52 s |
| Fern Hollow | 23.58 s | 39.29 s |
| Fern Hollow remnant | 7.05 s | 8.62 s |
| Highmere | 27.45 s | 27.11 s |
| Alderbridge | 12.08 s | 26.78 s |
| Alderbridge patrol route | 7.30 s | 13.22 s |
| Alderbridge remnant | 5.43 s | 20.84 s |
| Royal relief station | 6.45 s | 9.12 s |
| Nearby network site | 6.14 s | 6.91 s |
| Northern Pass | 4.09 s | 4.94 s |
| Fern Hollow Elder Light | 5.92 s | 6.51 s |
| Alderbridge Elder Light | 7.09 s | 9.84 s |
| Station Elder Light terrace | 6.84 s | 8.36 s |
| Network clearing Â· Elder Light | 4.85 s | 6.46 s |
| Valenne coastal harbor | 7.45 s | 13.74 s |

[Desktop follow-up data](after-desktop-all.json) · [Phone follow-up data](after-phone-all.json)

Median phone shader preparation was 2.14 s in Alpha 1.67 and 1.76 s in the final build.

[Alpha 1.67 raw measurements](before-all-all.json) · [Preview raw measurements](after-all-all.json) · [Brookstead reflection comparison](brookstead-reflections.jpg)
