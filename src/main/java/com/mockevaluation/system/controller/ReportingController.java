package com.mockevaluation.system.controller;

import com.mockevaluation.system.entity.EvaluationResult;
import com.mockevaluation.system.service.ReportingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportingController {

    @Autowired
    private ReportingService reportingService;

    @GetMapping("/batch/{batchId}/tech/{techId}")
    public ResponseEntity<List<EvaluationResult>> getBatchReport(
            @PathVariable Long batchId,
            @PathVariable Long techId) {
        return ResponseEntity.ok(reportingService.getBatchTechReport(batchId, techId));
    }

    @GetMapping("/stats/tech/{techId}")
    public ResponseEntity<Map<Integer, Double>> getAverageScores(@PathVariable Long techId) {
        return ResponseEntity.ok(reportingService.getAverageScorePerRound(techId));
    }

    @GetMapping("/export/batch/{batchId}/tech/{techId}")
    public ResponseEntity<String> exportCsvReport(
            @PathVariable Long batchId,
            @PathVariable Long techId) {
        String csvData = reportingService.generateCsvReport(batchId, techId);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=report.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvData);
    }
}
