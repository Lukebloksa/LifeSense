package com.example.lifesense.repositories;

import com.example.lifesense.entity.MeasurementEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface MeasurementRepository extends JpaRepository<MeasurementEntity, Long> {

    MeasurementEntity findFirstBySensorId_User_UserIdAndSensorId_SensorIdOrderByMeasuredAtDesc(String userId, String sensorId);

    long countBySensorId_User_UserId(String userId);

    @Modifying
    @Query("DELETE FROM MeasurementEntity m WHERE m.sensorId.sensorId = :sensorId")
    void deleteAllBySensor(String sensorId);
}
