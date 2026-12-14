package com.example.lifesense.models.form;

/**
 * Data, ktera posila frontend pri registraci.
 * Obsahuje jen to, co uzivatel sam vyplni (id ani apiKey si nastavit nemuze).
 */
public record UserFormModel(
        String username,
        String email,
        String password
) {
}
