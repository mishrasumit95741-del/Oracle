import type { ColumnMapping } from "../types/dataset";
import type { QualityReport } from "../types/qualityReport";
import type { User } from "../api/authApi";
import {
  buildQuality,
  buildPreview,
  inspectColumns,
  parseCsv,
  type ParsedCsv,
} from "./demoCsv";
import { DEMO_CREDENTIALS } from "./demoMode";
import { SAMPLE_DATASETS } from "./sampleData";

const DATASETS_KEY = "oracle.demo.datasets.v1";
const SESSION_KEY = "oracle.demo.session.v1";
const USERS_KEY = "oracle.demo.users.v1";

export interface DemoUser extends User {
  password: string;
}

export interface DemoDataset {
  id: string;
  owner_id: string;
  name: string;
  source: string;
  file_path: string;
  file_hash: string;
  created_at: string;
  updated_at: string;
  schema_json: { mapping?: ColumnMapping } | null;
  csv: string;
  size: number;
}

function storage(): Storage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

function read<T>(key: string, fallback: T): T {
  const raw = storage()?.getItem(key);
  if (!raw) {
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  storage()?.setItem(key, JSON.stringify(value));
}

function hash(text: string): string {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 0x01000193);
  }
  const hex = (value >>> 0).toString(16).padStart(8, "0");
  return hex.repeat(8).slice(0, 64);
}

let counter = 0;
function nextId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now()}-${counter}`;
}

function toPublicUser(user: DemoUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
  };
}

function seedUsers(): DemoUser[] {
  return [
    {
      id: "demo-user",
      name: "Demo User",
      email: DEMO_CREDENTIALS.email,
      role: "user",
      created_at: "2024-01-01T00:00:00Z",
      password: DEMO_CREDENTIALS.password,
    },
  ];
}

function seedDatasets(): DemoDataset[] {
  return SAMPLE_DATASETS.map((sample, index) => ({
    id: `demo-dataset-${index + 1}`,
    owner_id: "demo-user",
    name: sample.name,
    source: "demo-fixture",
    file_path: `demo/${sample.name}`,
    file_hash: hash(sample.csv),
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
    schema_json: null,
    csv: sample.csv,
    size: sample.csv.length,
  }));
}

function ensureSeeded(): void {
  const store = storage();
  if (!store) {
    return;
  }
  if (!store.getItem(USERS_KEY)) {
    write(USERS_KEY, seedUsers());
  }
  if (!store.getItem(DATASETS_KEY)) {
    write(DATASETS_KEY, seedDatasets());
  }
}

export function resetDemo(): void {
  const store = storage();
  if (!store) {
    return;
  }
  store.removeItem(DATASETS_KEY);
  store.removeItem(SESSION_KEY);
  store.removeItem(USERS_KEY);
  ensureSeeded();
}

export function listUsers(): DemoUser[] {
  ensureSeeded();
  return read<DemoUser[]>(USERS_KEY, []);
}

export function findUserByEmail(email: string): DemoUser | undefined {
  const normalized = email.trim().toLowerCase();
  return listUsers().find((user) => user.email.toLowerCase() === normalized);
}

export function addUser(user: DemoUser): void {
  const users = listUsers();
  users.push(user);
  write(USERS_KEY, users);
}

export function updateUser(user: DemoUser): void {
  const users = listUsers().map((item) => (item.id === user.id ? user : item));
  write(USERS_KEY, users);
}

export function getSessionUser(): DemoUser | null {
  ensureSeeded();
  return read<DemoUser | null>(SESSION_KEY, null);
}

export function setSessionUser(user: DemoUser): void {
  write(SESSION_KEY, user);
}

export function clearSession(): void {
  storage()?.removeItem(SESSION_KEY);
}

export function publicSessionUser(): User | null {
  const user = getSessionUser();
  return user ? toPublicUser(user) : null;
}

function allDatasets(): DemoDataset[] {
  ensureSeeded();
  return read<DemoDataset[]>(DATASETS_KEY, []);
}

function writeDatasets(datasets: DemoDataset[]): void {
  write(DATASETS_KEY, datasets);
}

export function listDatasets(ownerId: string): DemoDataset[] {
  return allDatasets()
    .filter((dataset) => dataset.owner_id === ownerId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getDataset(id: string): DemoDataset | undefined {
  return allDatasets().find((dataset) => dataset.id === id);
}

export function createDataset(ownerId: string, name: string, csv: string): DemoDataset {
  const now = new Date().toISOString();
  const dataset: DemoDataset = {
    id: nextId("demo-dataset"),
    owner_id: ownerId,
    name,
    source: "upload",
    file_path: `demo/${name}`,
    file_hash: hash(csv),
    created_at: now,
    updated_at: now,
    schema_json: null,
    csv,
    size: csv.length,
  };
  const datasets = allDatasets();
  datasets.unshift(dataset);
  writeDatasets(datasets);
  return dataset;
}

export function deleteDataset(id: string): void {
  writeDatasets(allDatasets().filter((dataset) => dataset.id !== id));
}

export function saveMapping(id: string, mapping: ColumnMapping): DemoDataset | undefined {
  const datasets = allDatasets();
  const index = datasets.findIndex((dataset) => dataset.id === id);
  if (index < 0) {
    return undefined;
  }
  const updated: DemoDataset = {
    ...datasets[index],
    schema_json: { mapping },
    updated_at: new Date().toISOString(),
  };
  datasets[index] = updated;
  writeDatasets(datasets);
  return updated;
}

function parsed(dataset: DemoDataset): ParsedCsv {
  return parseCsv(dataset.csv);
}

export function inspectDataset(id: string) {
  const dataset = getDataset(id);
  if (!dataset) {
    return null;
  }
  return inspectColumns(parsed(dataset));
}

export function previewDataset(id: string, limit: number) {
  const dataset = getDataset(id);
  if (!dataset) {
    return null;
  }
  const mapping = dataset.schema_json?.mapping ?? null;
  return buildPreview(parsed(dataset), limit, mapping);
}

export function qualityDataset(id: string): QualityReport | null {
  const dataset = getDataset(id);
  if (!dataset) {
    return null;
  }
  return buildQuality(parsed(dataset), dataset.schema_json?.mapping ?? null);
}

export { toPublicUser };