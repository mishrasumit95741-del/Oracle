import { httpClient } from "./httpClient";
import { endpoints } from "./endpoints";
import type { ModelListItem } from "../types/model";
import { DEMO_MODE } from "../demo/demoMode";
import { demoModels } from "../demo/demoForecast";

export const modelsApi = {
  list: (): Promise<ModelListItem[]> =>
    DEMO_MODE
      ? Promise.resolve(demoModels())
      : httpClient.get<ModelListItem[]>(endpoints.models),
};