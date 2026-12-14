package com.example.lifesense.services.dashboard;

import com.example.lifesense.entity.MeasurementEntity;
import com.example.lifesense.entity.UserEntity;
import com.example.lifesense.mappers.MeasurementMapper;
import com.example.lifesense.models.view.MeasurementSummaryViewModel;
import com.example.lifesense.models.view.MeasurementViewModel;
import com.example.lifesense.repositories.MeasurementRepository;
import com.example.lifesense.repositories.MeasurementSummaryRepository;
import com.example.lifesense.repositories.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class MeasurementServiceImpl implements MeasurementService {

    private final UserRepository userRepository;

    private final MeasurementRepository measurementRepository;

    private final MeasurementSummaryRepository measurementSummaryRepository;

    private final MeasurementMapper measurementMapper;

    public MeasurementServiceImpl(UserRepository userRepository, MeasurementRepository measurementRepository, MeasurementSummaryRepository measurementSummaryRepository, MeasurementMapper measurementMapper) {
        this.userRepository = userRepository;
        this.measurementRepository = measurementRepository;
        this.measurementSummaryRepository = measurementSummaryRepository;
        this.measurementMapper = measurementMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public MeasurementViewModel getLatestMeasurement(String userEmail, String sensorId) {
        UserEntity user = getUser(userEmail);
        MeasurementEntity measurement = measurementRepository.findFirstBySensorId_User_UserIdAndSensorId_SensorIdOrderByMeasuredAtDesc(user.getId(), sensorId);
        if (measurement == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Measurement not found");
        }
        return measurementMapper.toViewModel(measurement);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MeasurementSummaryViewModel> getWeeklyMeasurements(String userEmail, String sensorId) {
        UserEntity user = getUser(userEmail);
        return measurementMapper.toSummaryViewModels(measurementSummaryRepository.weeklyMeasurements(user.getId(), sensorId));
    }

    @Override
    @Scheduled(cron = "0 0 * * * *")
    public void getMeasurementSummary() {
        measurementSummaryRepository.calculateMeasurementSummary();
    }

    private UserEntity getUser(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        return user;
    }
}
