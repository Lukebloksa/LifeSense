package com.example.lifesense.models.form;

/**
 * Data, ktera posila frontend pri prihlaseni.
 */
public record LoginFormModel(
        String email,
        String password
) {
}
