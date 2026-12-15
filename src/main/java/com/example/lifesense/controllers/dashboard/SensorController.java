package com.example.lifesense.controllers.dashboard;

import com.example.lifesense.models.form.SensorFormModel;
import com.example.lifesense.models.form.SensorUpdateFormModel;
import com.example.lifesense.models.view.SensorViewModel;
import com.example.lifesense.services.dashboard.SensorService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Uzivatel se bere z JWT tokenu (authentication.getName() = email),
 * takze nikdo nemuze cizim id cist nebo menit senzory jineho uzivatele.
 */
@RestController
@RequestMapping("/api/dashboard")
public class SensorController {

    private final SensorService sensorService;

    public SensorController(SensorService sensorService) {
        this.sensorService = sensorService;
    }

    @GetMapping("/sensors")
    public List<SensorViewModel> getSensors(Authentication authentication) {
        return sensorService.getSensorsForUser(authentication.getName());
    }

    @PostMapping("/sensors")
    @ResponseStatus(HttpStatus.CREATED)
    public SensorViewModel createSensor(Authentication authentication, @RequestBody SensorFormModel sensor) {
        return sensorService.createSensor(authentication.getName(), sensor);
    }

    @PutMapping("/sensors/{sensorId}")
    public SensorViewModel updateSensor(Authentication authentication, @PathVariable String sensorId, @RequestBody SensorUpdateFormModel sensor) {
        return sensorService.updateSensor(authentication.getName(), sensorId, sensor);
    }

    @DeleteMapping("/sensors/{sensorId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSensor(Authentication authentication, @PathVariable String sensorId) {
        sensorService.deleteSensor(authentication.getName(), sensorId);
    }
}
