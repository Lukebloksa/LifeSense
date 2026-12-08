package com.example.lifesense.services.auth;

import com.example.lifesense.entity.UserEntity;
import com.example.lifesense.models.form.UserFormModel;
import com.example.lifesense.repositories.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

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
        UserEntity userEntity = userMapper.toEntity(user);
        String encodedPassword = passwordEncoder.encode(userEntity.getPassword());
        userEntity.setPassword(encodedPassword);
        userEntity.setApiKey(UUID.randomUUID().toString());
        userRepository.save(userEntity);
        return jwtServiceImpl.generateToken(userEntity.getEmail());
    }

    @Override
    public UserEntity login(String email, String password) {
        UserEntity user = userRepository.findByEmail(email);
        if (user != null && passwordEncoder.matches(password, user.getPassword())) {
            return user;
        }
        return null;
    }
}
