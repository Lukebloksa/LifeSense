package com.example.lifesense.services.account;

import com.example.lifesense.entity.SensorEntity;
import com.example.lifesense.entity.UserEntity;
import com.example.lifesense.mappers.UserMapper;
import com.example.lifesense.models.form.AccountUpdateFormModel;
import com.example.lifesense.models.form.PasswordChangeFormModel;
import com.example.lifesense.models.view.AccountViewModel;
import com.example.lifesense.repositories.MeasurementRepository;
import com.example.lifesense.repositories.MeasurementSummaryRepository;
import com.example.lifesense.repositories.SensorRepository;
import com.example.lifesense.repositories.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class AccountServiceImpl implements AccountService {

    private static final int MIN_PASSWORD_LENGTH = 8;

    private final UserRepository userRepository;

    private final SensorRepository sensorRepository;

    private final MeasurementRepository measurementRepository;

    private final MeasurementSummaryRepository measurementSummaryRepository;

    private final PasswordEncoder passwordEncoder;

    private final UserMapper userMapper;

    public AccountServiceImpl(UserRepository userRepository, SensorRepository sensorRepository, MeasurementRepository measurementRepository,
                              MeasurementSummaryRepository measurementSummaryRepository, PasswordEncoder passwordEncoder, UserMapper userMapper) {
        this.userRepository = userRepository;
        this.sensorRepository = sensorRepository;
        this.measurementRepository = measurementRepository;
        this.measurementSummaryRepository = measurementSummaryRepository;
        this.passwordEncoder = passwordEncoder;
        this.userMapper = userMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public AccountViewModel getAccount(String userEmail) {
        return toViewModel(getUser(userEmail));
    }

    @Override
    @Transactional
    public AccountViewModel updateAccount(String userEmail, AccountUpdateFormModel account) {
        if (isBlank(account.username())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username is required");
        }
        UserEntity user = getUser(userEmail);
        user.setUsername(account.username().trim());
        return toViewModel(userRepository.save(user));
    }

    @Override
    @Transactional
    public void changePassword(String userEmail, PasswordChangeFormModel passwords) {
        if (isBlank(passwords.newPassword()) || passwords.newPassword().length() < MIN_PASSWORD_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must have at least 8 characters");
        }
        UserEntity user = getUser(userEmail);
        if (isBlank(passwords.currentPassword()) || !passwordEncoder.matches(passwords.currentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Current password is wrong");
        }
        user.setPassword(passwordEncoder.encode(passwords.newPassword()));
        userRepository.save(user);
    }

    @Override
    @Transactional
    public AccountViewModel regenerateApiKey(String userEmail) {
        UserEntity user = getUser(userEmail);
        user.setApiKey(UUID.randomUUID().toString());
        return toViewModel(userRepository.save(user));
    }

    @Override
    @Transactional
    public void deleteAccount(String userEmail) {
        UserEntity user = getUser(userEmail);
        List<SensorEntity> sensors = sensorRepository.findByUser_UserId(user.getId());
        for (SensorEntity sensor : sensors) {
            measurementRepository.deleteAllBySensor(sensor.getId());
            measurementSummaryRepository.deleteAllBySensor(sensor.getId());
        }
        sensorRepository.deleteAll(sensors);
        userRepository.delete(user);
    }

    private AccountViewModel toViewModel(UserEntity user) {
        long sensorCount = sensorRepository.countByUser_UserId(user.getId());
        long measurementCount = measurementRepository.countBySensorId_User_UserId(user.getId());
        return userMapper.toAccountViewModel(user, sensorCount, measurementCount);
    }

    private UserEntity getUser(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        return user;
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
