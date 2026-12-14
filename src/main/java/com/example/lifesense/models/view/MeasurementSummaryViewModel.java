package com.example.lifesense.models.view;

import java.time.LocalDateTime;

/**
 * Hodinovy souhrn mereni (prumer, minimum, maximum) pro grafy na frontendu.
 */
public record MeasurementSummaryViewModel(
        String sensorId,
        Double avgValue,
        Double minValue,
        Double maxValue,
        LocalDateTime hourTimestamp
) {
}
