import { httpClient } from "./httpClient";
import { endpoints } from "./endpoints";
import type {
  ForecastCreate,
  ForecastRunDetail,
  ForecastRunList,
} from "../types/forecast";
import { DEMO_MODE } from "../demo/demoMode";
import {
  demoCreateForecast,
  demoGetForecast,
  demoListForecasts,
} from "../demo/demoForecast";

export const forecastsApi = {
  list: (): Promise<ForecastRunList> =>
    DEMO_MODE
      ? Promise.resolve(demoListForecasts())
      : httpClient.get<ForecastRunList>(endpoints.forecasts),
  create: (payload: ForecastCreate): Promise<ForecastRunDetail> =>
    DEMO_MODE
      ? Promise.resolve(demoCreateForecast(payload))
      : httpClient.post<ForecastRunDetail>(endpoints.forecasts, payload),
  get: (id: string): Promise<ForecastRunDetail> =>
    DEMO_MODE
      ? Promise.resolve(demoGetForecast(id))
      : httpClient.get<ForecastRunDetail>(endpoints.forecastById(id)),
};