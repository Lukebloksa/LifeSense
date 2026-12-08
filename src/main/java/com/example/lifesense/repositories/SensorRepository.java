package com.example.lifesense.repositories;

import com.example.lifesense.entity.SensorEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface SensorRepository extends JpaRepository<SensorEntity, String> {

    List<SensorEntity> findByUser_Id(String userId);

    default List<SensorEntity> findByUserId_Id(String userId) {
        return findByUser_Id(userId);
    }

    @Query("UPDATE sensor_entity SET name= :newName WHERE id= :sensorId;")
    SensorEntity updateSensorsName(String sensorId, String newName);
}
