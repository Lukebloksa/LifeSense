package com.example.lifesense.repositories;

import com.example.lifesense.entity.SensorEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SensorRepository extends JpaRepository<SensorEntity, String> {

    List<SensorEntity> findByUser_UserId(String userId);

    long countByUser_UserId(String userId);
}
