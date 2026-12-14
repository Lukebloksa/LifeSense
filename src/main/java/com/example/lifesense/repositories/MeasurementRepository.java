package com.example.lifesense.repositories;

import com.example.lifesense.entity.MeasurementEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MeasurementRepository extends JpaRepository<MeasurementEntity, Long> {

    MeasurementEntity findFirstBySensorId_User_UserIdAndSensorId_SensorIdOrderByMeasuredAtDesc(String userId, String sensorId);
}
