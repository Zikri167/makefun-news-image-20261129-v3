# The World Today — Sunday 29 November 2026

[![news-image-20261129](https://make.fun/badge/competition/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129)
[![Rank](https://make.fun/badge/rank/Zikri167/makefun-news-image-20261129-v3.svg)](https://make.fun/bounty/news-image-20261129)
[![Reward](https://make.fun/badge/reward/Zikri167/makefun-news-image-20261129-v3.svg)](https://make.fun/bounty/news-image-20261129)

A one-page newspaper image summing up the world's news of Sunday 29 November 2026, drawn entirely by `main.ts` (Node 22, standard library only, no network, deterministic output).

## What the page shows

- **Lead — Spain votes:** a snap general election, 38.7 million voters, polls open 09:00–20:00. The conservative PP leads the polls and needs Vox for 176 of 350 seats, so the far right could enter national government for the first time in 50 years; PM Pedro Sanchez, in power 8 years, fights to survive. Spanish flag, ballot box, and a haloed dusk sun — the page's only bright spot.
- **Afghanistan:** a school blast in Asadabad, Kunar — 10 pupils killed, more than 100 injured. The panel is drawn as a clear, readable school building (pale walls, rows of windows, red roof, small flag) beside a thick column of layered grey smoke rising over rubble.
- **Taiwan:** voters say YES to nuclear power — the referendum passes 7.4M to 4.6M, turnout 62.79%, ending the nuclear-free policy.
- **Israel:** Netanyahu offers rival Gadi Eisenkot the first turn as prime minister in unity-government talks.
- **California:** a magnitude 5.0 quake rattles Los Angeles, tremors felt across Southern California — cracked towers and a seismograph trace.
- **In brief:** New Zealand's hung vote, Saudi intercepting a Houthi missile, Russian drones hitting Ukraine's power grid, a US east-coast storm leaving 160,000 without power, Alcaraz sending Spain to the Davis Cup final, the Marsa Virgo crew freed, and hackers breaching USAF Cloud One.
- **Markets ticker:** real Friday 28 November closes — S&P 500 +1.6%, NASDAQ +2.3%.

## Run it

```sh
node main.ts
```

Writes `entry.png` (1024×1024, under 1 MiB) to `$MAKEFUN_OUTPUT_DIR`, or `/output/entry.png` by default. Running it twice produces byte-identical output.
