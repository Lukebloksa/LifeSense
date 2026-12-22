import { EXPLANATION_CONTENT, METRIC_ORDER, MetricSlug, ScaleSegment } from "./explanationData";

// short sentence shown at bottom of sensor card for every scale segment
const SEGMENT_HINTS: Record<MetricSlug, Record<string, string>> = {
    "air-temperature": {
        "Too Cold": "Room is too cold, consider heating.",
        "Ideal Zone": "Comfortable indoor warmth.",
        "Warm": "A bit warm, short airing helps.",
        "Too Hot": "Too hot, cool the room down.",
    },
    "humidity": {
        "Too Dry": "Air is too dry, add some moisture.",
        "Low": "Slightly dry air.",
        "Ideal Zone": "Healthy humidity level.",
        "Too Humid": "Too humid, ventilate the room.",
    },
    "surface-temperature": {
        "Mold Risk": "Cold surface, risk of condensation.",
        "Ideal Zone": "Surfaces are dry and safe.",
        "Warm": "Surface is warmer than usual.",
        "Overheated": "Surface is overheated.",
    },
    "co2": {
        "Fresh Air": "Fresh air, keep it up.",
        "Moderate": "Air is getting stale.",
        "Stuffy": "Stuffy air, open a window.",
        "Poor Air": "Poor air, ventilate now.",
    },
};

export interface SensorStatus {
    metric: MetricSlug;
    segment: ScaleSegment;
    hint: string;
    // ideal range without "Ideal: " prefix (e.g. 20–24°C)
    idealRange: string;
    guideLabel: string;
}

// finds explanation page that belongs to sensor type
export function getMetricForSensorType(type: string): MetricSlug | null {
    const normalized = type.toLowerCase();
    return METRIC_ORDER.find((slug) => EXPLANATION_CONTENT[slug].sensorTypes.includes(normalized)) ?? null;
}

// gets status of value on scale of sensor type, null for unknown types
export function getSensorStatus(type: string, value: number): SensorStatus | null {
    const metric = getMetricForSensorType(type);
    if (!metric) return null;

    const content = EXPLANATION_CONTENT[metric];
    const segments = content.scale.segments;
    const segment = segments.find((seg) => value < seg.max) ?? segments[segments.length - 1];

    return {
        metric,
        segment,
        hint: SEGMENT_HINTS[metric][segment.label] ?? "",
        idealRange: content.scale.idealLabel.replace(/^Ideal:\s*/, ""),
        guideLabel: `${content.mobileLabel} guide`,
    };
}
