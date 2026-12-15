// sensor types that can be added, value is saved in sensor.type on backend
export interface SensorTypeOption {
    value: string;
    label: string;
    unit: string;
}

export const SENSOR_TYPES: SensorTypeOption[] = [
    { value: 'air-temperature', label: 'Air temperature', unit: '°C' },
    { value: 'humidity', label: 'Humidity', unit: '%' },
    { value: 'surface-temperature', label: 'Surface temperature', unit: '°C' },
    { value: 'co2', label: 'CO₂', unit: 'ppm' },
];

// gets label for sensor type, old type "temperature" is air temperature
export function getSensorTypeLabel(type: string): string {
    const normalized = type.toLowerCase() === 'temperature' ? 'air-temperature' : type.toLowerCase();
    return SENSOR_TYPES.find((option) => option.value === normalized)?.label ?? type;
}
