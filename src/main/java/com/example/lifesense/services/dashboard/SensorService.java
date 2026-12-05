package com.example.lifesense.services.dashboard;

import com.example.lifesense.models.SensorEntity;

import java.util.List;

public interface SensorService {

    /*
     * Gets sensors for user
     */
    List<SensorEntity> getSensorsForUser(String userEmail);

    /*
     * Creates a new sensor for user
     */
    SensorEntity createSensor(String userId, SensorEntity sensor);

    /*
     * Updates sensor (name update, nothing else is needed to be editable or it shouldnt be editable at all)
     */
    void updateSensor(String sensorId, String newName);
}
