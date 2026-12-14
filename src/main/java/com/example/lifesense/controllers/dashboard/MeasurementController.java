package com.example.lifesense.controllers.dashboard;

import com.example.lifesense.models.view.MeasurementSummaryViewModel;
import com.example.lifesense.models.view.MeasurementViewModel;
import com.example.lifesense.services.dashboard.MeasurementService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class MeasurementController {

    private final MeasurementService measurementService;

    public MeasurementController(MeasurementService measurementService) {
        this.measurementService = measurementService;
    }

    @GetMapping("/measurement/sensor/{sensorId}")
    public MeasurementViewModel getLatestMeasurement(Authentication authentication, @PathVariable String sensorId) {
        return measurementService.getLatestMeasurement(authentication.getName(), sensorId);
    }

    @GetMapping("/measurement/sensor/{sensorId}/weekly")
    public List<MeasurementSummaryViewModel> getWeeklyMeasurements(Authentication authentication, @PathVariable String sensorId) {
        return measurementService.getWeeklyMeasurements(authentication.getName(), sensorId);
    }
}
