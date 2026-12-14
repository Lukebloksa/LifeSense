package com.example.lifesense.controllers.auth;

import com.example.lifesense.entity.UserEntity;
import com.example.lifesense.models.form.LoginFormModel;
import com.example.lifesense.models.form.UserFormModel;
import com.example.lifesense.services.auth.AuthService;
import com.example.lifesense.services.auth.JwtServiceImpl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    private final JwtServiceImpl jwtServiceImpl;

    public AuthController(AuthService authService, JwtServiceImpl jwtServiceImpl) {
        this.authService = authService;
        this.jwtServiceImpl = jwtServiceImpl;
    }

    @PostMapping("/registration")
    public String registration(@RequestBody UserFormModel user) {
        return authService.registration(user);
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody LoginFormModel user) {
        UserEntity authenticated = authService.login(user.email(), user.password());
        if (authenticated == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
        }
        return ResponseEntity.ok(jwtServiceImpl.generateToken(authenticated.getEmail()));
    }
}
