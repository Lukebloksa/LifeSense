package com.example.lifesense.services.dashboard;

import com.example.lifesense.entity.SensorEntity;
import com.example.lifesense.entity.UserEntity;
import com.example.lifesense.mappers.SensorMapper;
import com.example.lifesense.models.form.SensorFormModel;
import com.example.lifesense.models.form.SensorUpdateFormModel;
import com.example.lifesense.models.view.SensorViewModel;
import com.example.lifesense.repositories.MeasurementRepository;
import com.example.lifesense.repositories.MeasurementSummaryRepository;
import com.example.lifesense.repositories.SensorRepository;
import com.example.lifesense.repositories.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class SensorServiceImpl implements SensorService {

    private final UserRepository userRepository;

    private final SensorRepository sensorRepository;

    private final MeasurementRepository measurementRepository;

    private final MeasurementSummaryRepository measurementSummaryRepository;

    private final SensorMapper sensorMapper;

    public SensorServiceImpl(UserRepository userRepository, SensorRepository sensorRepository, MeasurementRepository measurementRepository,
                             MeasurementSummaryRepository measurementSummaryRepository, SensorMapper sensorMapper) {
        this.userRepository = userRepository;
        this.sensorRepository = sensorRepository;
        this.measurementRepository = measurementRepository;
        this.measurementSummaryRepository = measurementSummaryRepository;
        this.sensorMapper = sensorMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<SensorViewModel> getSensorsForUser(String userEmail) {
        UserEntity user = getUser(userEmail);
        return sensorMapper.toViewModels(sensorRepository.findByUser_UserId(user.getId()));
    }

    @Override
    @Transactional
    public SensorViewModel createSensor(String userEmail, SensorFormModel sensor) {
        if (isBlank(sensor.name()) || isBlank(sensor.type()) || isBlank(sensor.unit())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name, type and unit are required");
        }
        UserEntity user = getUser(userEmail);
        SensorEntity newSensor = sensorMapper.toEntity(sensor);
        newSensor.setUser(user);
        return sensorMapper.toViewModel(sensorRepository.save(newSensor));
    }

    @Override
    @Transactional
    public SensorViewModel updateSensor(String userEmail, String sensorId, SensorUpdateFormModel sensor) {
        if (isBlank(sensor.name())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name is required");
        }
        SensorEntity existing = getOwnedSensor(userEmail, sensorId);
        existing.setName(sensor.name());
        return sensorMapper.toViewModel(sensorRepository.save(existing));
    }

    @Override
    @Transactional
    public void deleteSensor(String userEmail, String sensorId) {
        SensorEntity existing = getOwnedSensor(userEmail, sensorId);
        measurementRepository.deleteAllBySensor(existing.getId());
        measurementSummaryRepository.deleteAllBySensor(existing.getId());
        sensorRepository.delete(existing);
    }

    // gets sensor only if it belongs to user, otherwise 404
    private SensorEntity getOwnedSensor(String userEmail, String sensorId) {
        UserEntity user = getUser(userEmail);
        SensorEntity existing = sensorRepository.findById(sensorId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sensor not found"));
        if (!existing.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Sensor not found");
        }
        return existing;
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
