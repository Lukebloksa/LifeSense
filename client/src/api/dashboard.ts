import { authFetch } from '../utils/auth';

// types same as view models on backend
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

// gets json with token, returns null on 404 and throws error if request fails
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

// gets latest measurement of sensor or null if there is none
export async function getLatestMeasurement(sensorId: string): Promise<Measurement | null> {
    return getJson<Measurement>(`/api/dashboard/measurement/sensor/${encodeURIComponent(sensorId)}`);
}

// gets hourly summaries from last week for graph
export async function getWeeklyMeasurements(sensorId: string): Promise<MeasurementSummary[]> {
    return (await getJson<MeasurementSummary[]>(`/api/dashboard/measurement/sensor/${encodeURIComponent(sensorId)}/weekly`)) ?? [];
}
