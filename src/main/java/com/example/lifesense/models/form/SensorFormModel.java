package com.example.lifesense.models.form;

/**
 * Data pro vytvoreni noveho senzoru. Id a vlastnika senzoru nastavuje server,
 * ne frontend.
 */
public record SensorFormModel(
        String name,
        String type,
        String unit
) {
}
