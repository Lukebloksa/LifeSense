package com.example.lifesense.services.dashboard;

import com.example.lifesense.models.form.SensorFormModel;
import com.example.lifesense.models.form.SensorUpdateFormModel;
import com.example.lifesense.models.view.SensorViewModel;

import java.util.List;

public interface SensorService {

    /*
     * Gets sensors for the logged in user
     */
    List<SensorViewModel> getSensorsForUser(String userEmail);

    /*
     * Creates a new sensor for the logged in user
     */
    SensorViewModel createSensor(String userEmail, SensorFormModel sensor);

    /*
     * Updates sensor (name update, nothing else is needed to be editable or it shouldnt be editable at all)
     */
    SensorViewModel updateSensor(String userEmail, String sensorId, SensorUpdateFormModel sensor);

    /*
     * Deletes sensor with all its measurements and hourly summaries
     */
    void deleteSensor(String userEmail, String sensorId);
}
