package com.example.lifesense.services.auth;

import com.example.lifesense.entity.UserEntity;
import com.example.lifesense.models.form.UserFormModel;

public interface AuthService {

    /*
     * Registration of a new user (Username, Email and Password)
     */
    String registration(UserFormModel user);

    /*
     * Login of an existing user (Email and Password)
     */
    UserEntity login(String email, String password);

}
