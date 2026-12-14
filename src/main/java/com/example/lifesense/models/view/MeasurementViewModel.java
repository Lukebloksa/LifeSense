package com.example.lifesense.models.view;

import java.time.LocalDateTime;

/**
 * Jedno mereni pro frontend. Misto celeho senzoru (a pres nej i uzivatele)
 * posila jen id senzoru.
 */
public record MeasurementViewModel(
        String sensorId,
        Double value,
        LocalDateTime measuredAt
) {
}
