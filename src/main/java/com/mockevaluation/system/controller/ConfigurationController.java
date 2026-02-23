package com.mockevaluation.system.controller;

import com.mockevaluation.system.entity.Batch;
import com.mockevaluation.system.entity.RoundConfig;
import com.mockevaluation.system.entity.Technology;
import com.mockevaluation.system.service.ConfigurationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/config")
@CrossOrigin(origins = "*") // Allow frontend access
public class ConfigurationController {

    @Autowired
    private ConfigurationService configurationService;

    // Batches
    @PostMapping("/batches")
    public ResponseEntity<Batch> createBatch(@RequestBody Batch batch) {
        return ResponseEntity.ok(configurationService.createBatch(batch));
    }

    @GetMapping("/batches")
    public ResponseEntity<List<Batch>> getAllBatches() {
        return ResponseEntity.ok(configurationService.getAllBatches());
    }

    @DeleteMapping("/batches/{id}")
    public ResponseEntity<Void> deleteBatch(@PathVariable Long id) {
        configurationService.deleteBatch(id);
        return ResponseEntity.ok().build();
    }

    // Technologies
    @PostMapping("/technologies")
    public ResponseEntity<Technology> createTechnology(@RequestBody Technology technology) {
        return ResponseEntity.ok(configurationService.createTechnology(technology));
    }

    @GetMapping("/technologies")
    public ResponseEntity<List<Technology>> getAllTechnologies() {
        return ResponseEntity.ok(configurationService.getAllTechnologies());
    }

    @DeleteMapping("/technologies/{id}")
    public ResponseEntity<Void> deleteTechnology(@PathVariable Long id) {
        configurationService.deleteTechnology(id);
        return ResponseEntity.ok().build();
    }

    // Rounds
    @PostMapping("/rounds")
    public ResponseEntity<RoundConfig> configureRound(@RequestBody RoundConfig roundConfig) {
        return ResponseEntity.ok(configurationService.configureRound(roundConfig));
    }

    @GetMapping("/rounds/{technologyId}")
    public ResponseEntity<List<RoundConfig>> getRoundsByTechnology(@PathVariable Long technologyId) {
        return ResponseEntity.ok(configurationService.getRoundsByTechnology(technologyId));
    }

    @ExceptionHandler(com.mockevaluation.system.exception.ResourceInUseException.class)
    public ResponseEntity<String> handleResourceInUse(com.mockevaluation.system.exception.ResourceInUseException e) {
        return ResponseEntity.status(org.springframework.http.HttpStatus.CONFLICT).body(e.getMessage());
    }
}
