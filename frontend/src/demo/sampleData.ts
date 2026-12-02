function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function iso(date: Date): string {
  return (
    `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}Z`
  );
}

function round(value: number, digits = 1): string {
  const factor = 10 ** digits;
  return (Math.round(value * factor) / factor).toFixed(digits);
}

interface BuildOptions {
  messy: boolean;
}

function buildCsv({ messy }: BuildOptions): string {
  const lines: string[] = ["timestamp,target,temperature,humidity,is_weekend"];
  const start = Date.UTC(2024, 0, 1, 0, 0, 0);
  let previousTimestamp = "";

  for (let i = 0; i < 48; i += 1) {
    const hour = i % 24;
    const day = Math.floor(i / 24);
    const weekend = day >= 5 ? 1 : 0;
    const daily = Math.sin(((hour - 6) / 24) * Math.PI * 2);
    const target = 1200 + 420 * daily + day * 35 + ((i * 37) % 60) - 30;
    const temperature = 14 + 6 * Math.sin(((hour - 8) / 24) * Math.PI * 2) + day;
    const humidity = 62 - 8 * daily + ((i * 13) % 10);

    const current = new Date(start + i * 60 * 60 * 1000);
    let timestamp = iso(current);

    if (messy && i === 10) {
      timestamp = previousTimestamp;
    }
    if (messy && i === 40) {
      current.setUTCHours(current.getUTCHours() + 1);
      timestamp = iso(current);
    }
    previousTimestamp = timestamp;

    const targetCell = messy && i === 20 ? "" : round(target);
    const temperatureCell = messy && i === 30 ? "" : round(temperature);
    const humidityCell = round(humidity);

    lines.push(
      [timestamp, targetCell, temperatureCell, humidityCell, String(weekend)].join(",")
    );
  }

  return lines.join("\n");
}

export const CLEAN_SAMPLE_CSV = buildCsv({ messy: false });
export const MESSY_SAMPLE_CSV = buildCsv({ messy: true });

export const SAMPLE_DATASETS = [
  {
    name: "electricity-demand-clean.csv",
    csv: CLEAN_SAMPLE_CSV,
    description: "48 hourly readings, complete and regular.",
  },
  {
    name: "electricity-demand-messy.csv",
    csv: MESSY_SAMPLE_CSV,
    description: "Contains a duplicate, gaps and missing values for quality demos.",
  },
] as const;