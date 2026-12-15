import { Sensor } from './dashboard';
import { sendJson } from './request';

export interface SensorForm {
    name: string;
    type: string;
    unit: string;
}

export async function createSensor(sensor: SensorForm): Promise<Sensor> {
    return sendJson<Sensor>('/api/dashboard/sensors', 'POST', sensor, {
        400: 'Please fill in name, type and unit.',
    });
}

export async function renameSensor(sensorId: string, name: string): Promise<Sensor> {
    return sendJson<Sensor>(`/api/dashboard/sensors/${encodeURIComponent(sensorId)}`, 'PUT', { name }, {
        400: 'Name cannot be empty.',
        404: 'Sensor was not found.',
    });
}

// deletes sensor with all its measurements
export async function deleteSensor(sensorId: string): Promise<void> {
    await sendJson(`/api/dashboard/sensors/${encodeURIComponent(sensorId)}`, 'DELETE', undefined, {
        404: 'Sensor was not found.',
    });
}
