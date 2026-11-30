import { httpClient } from "./httpClient";
import { endpoints } from "./endpoints";
import type { DomainInfo } from "../types/domain";
import { DEMO_MODE } from "../demo/demoMode";
import { ApiError } from "./apiErrors";

const DEMO_DOMAINS: DomainInfo[] = [
  {
    key: "electricity_demand",
    name: "Electricity Demand",
    description: "Hourly electricity demand forecasting with seasonal baselines.",
    supported_models: ["naive", "seasonal_naive"],
  },
];

export const domainsApi = {
  list: (): Promise<DomainInfo[]> =>
    DEMO_MODE
      ? Promise.resolve(DEMO_DOMAINS)
      : httpClient.get<DomainInfo[]>(endpoints.domains),

  get: (key: string): Promise<DomainInfo> =>
    DEMO_MODE
      ? Promise.resolve(
          DEMO_DOMAINS.find((domain) => domain.key === key) ??
            (() => {
              throw new ApiError(404, "not_found", "Domain not found");
            })()
        )
      : httpClient.get<DomainInfo>(endpoints.domainByKey(key)),
};