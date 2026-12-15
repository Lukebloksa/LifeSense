package com.example.lifesense.models.form;

/**
 * Profile update, only username can be changed (email is used in jwt token)
 */
public record AccountUpdateFormModel(
        String username
) {
}
