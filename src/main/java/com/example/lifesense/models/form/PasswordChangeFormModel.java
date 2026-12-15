package com.example.lifesense.models.form;

/**
 * Password change, current password is needed to confirm it is the user
 */
public record PasswordChangeFormModel(
        String currentPassword,
        String newPassword
) {
}
