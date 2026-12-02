# Dataset Sources

All entries are verified against the official source page. No source, license, or value in this repository is invented. If a detail could not be verified it is marked "unverified".

## Active source — PJM Hourly Energy Consumption (PJME)

- **Dataset:** Hourly Energy Consumption (PJM Interconnection, United States)
- **Publisher / author:** Rob Mulla (Kaggle), original data from PJM Interconnection LLC
- **Official page:** https://www.kaggle.com/datasets/robikscube/hourly-energy-consumption
- **File used:** `PJME_hourly.csv` (PJM East region), columns `Datetime`, `PJME_MW`
- **License:** CC0 1.0 (Public Domain) — stated on the Kaggle dataset card
- **Access date:** 2026-12-02
- **Coverage:** 2002-12-31 01:00:00 to 2018-08-03 00:00:00 (145,366 raw rows)
- **Frequency:** hourly
- **Timezone:** naive local clock, no offset (DST alignment unverified)
- **Geography:** PJM East (PJME), United States — **not India**
- **Units:** demand in MW
- **Download method:** Kaggle public dataset download API
  `https://www.kaggle.com/api/v1/datasets/download/robikscube/hourly-energy-consumption`
- **Raw SHA-256:** `4EB2B16D42BF07EC41AB55CB842191594CB69452725A6D3C0991658A628FDE84`

### Redistribution

CC0 1.0 places the dataset in the public domain; redistribution and modification are permitted without attribution (attribution is still given here as good practice). The raw file is stored unchanged.

## Candidate sources (documented, not yet downloaded)

- **Open Power System Data (OPSD) Time Series** — EU load actual + day-ahead forecast, hourly, MW.
  - Page: https://doi.org/10.25832/time_series/2020-10-06
  - License: CC BY 4.0 (attribution required)
- **UCI ElectricityLoadDiagrams20112014** — 370 Portugal clients, 15-min, kW.
  - Page: https://archive.ics.uci.edu/dataset/321/electricityloaddiagrams20112014
  - DOI: https://doi.org/10.24432/C58C86
  - License: CC BY 4.0 (attribution required)

These are recorded for future integration only. No data from them is included.