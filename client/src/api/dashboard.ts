import { authFetch } from '../utils/auth';

// same shape as view models on backend (models/view)
export interface Sensor {
    id: string;
    name: string;
    type: string;
    unit: string;
}

export interface Measurement {
    sensorId: string;
    value: number;
    measuredAt: string;
}

export interface MeasurementSummary {
    sensorId: string;
    avgValue: number;
    minValue: number;
    maxValue: number;
    hourTimestamp: string;
}

// GET with jwt token, returns null on 404, throws readable error otherwise
async function getJson<T>(path: string): Promise<T | null> {
    let res: Response;
    try {
        res = await authFetch(path);
    } catch {
        throw new Error('Cannot reach the server. Please try again later.');
    }

    if (res.status === 404) {
        return null;
    }
    if (!res.ok) {
        throw new Error(`Loading data failed (${res.status}).`);
    }

    return (await res.json()) as T;
}

export async function getSensors(): Promise<Sensor[]> {
    return (await getJson<Sensor[]>('/api/dashboard/sensors')) ?? [];
}

// null = sensor has no measurement yet
export async function getLatestMeasurement(sensorId: string): Promise<Measurement | null> {
    return getJson<Measurement>(`/api/dashboard/measurement/sensor/${encodeURIComponent(sensorId)}`);
}

// hourly summaries for the last week (for graph)
export async function getWeeklyMeasurements(sensorId: string): Promise<MeasurementSummary[]> {
    return (await getJson<MeasurementSummary[]>(`/api/dashboard/measurement/sensor/${encodeURIComponent(sensorId)}/weekly`)) ?? [];
}
