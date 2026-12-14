package com.example.lifesense.models.form;

/**
 * Jedno mereni, ktere posila senzor. Cas mereni a id doplni server.
 */
public record MeasurementFormModel(
        String sensorId,
        Double value
) {
}
