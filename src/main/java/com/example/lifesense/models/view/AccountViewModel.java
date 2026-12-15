package com.example.lifesense.models.view;

/**
 * Account of logged in user with api key and counts for settings
 */
public record AccountViewModel(
        String username,
        String email,
        String apiKey,
        long sensorCount,
        long measurementCount
) {
}
