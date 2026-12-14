package com.example.lifesense.models.view;

/**
 * Senzor tak, jak ho vidi frontend. Neobsahuje vlastnika (UserEntity),
 * takze se na frontend nedostane heslo, email ani apiKey uzivatele.
 */
public record SensorViewModel(
        String id,
        String name,
        String type,
        String unit
) {
}
