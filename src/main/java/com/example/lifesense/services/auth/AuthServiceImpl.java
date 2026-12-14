package com.example.lifesense.services.auth;

import com.example.lifesense.entity.UserEntity;
import com.example.lifesense.mappers.UserMapper;
import com.example.lifesense.models.form.UserFormModel;
import com.example.lifesense.repositories.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final JwtServiceImpl jwtServiceImpl;

    private final UserMapper userMapper;

    public AuthServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtServiceImpl jwtServiceImpl, UserMapper userMapper) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtServiceImpl = jwtServiceImpl;
        this.userMapper = userMapper;
    }

    @Override
    public String registration(UserFormModel user) {
        if (isBlank(user.username()) || isBlank(user.email()) || isBlank(user.password())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username, email and password are required");
        }
        if (userRepository.findByEmail(user.email()) != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }

        UserEntity userEntity = userMapper.toEntity(user);
        String encodedPassword = passwordEncoder.encode(userEntity.getPassword());
        userEntity.setPassword(encodedPassword);
        userEntity.setApiKey(UUID.randomUUID().toString());
        userRepository.save(userEntity);
        return jwtServiceImpl.generateToken(userEntity.getEmail());
    }

    @Override
    public UserEntity login(String email, String password) {
        if (isBlank(email) || isBlank(password)) {
            return null;
        }
        UserEntity user = userRepository.findByEmail(email);
        if (user != null && passwordEncoder.matches(password, user.getPassword())) {
            return user;
        }
        return null;
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
