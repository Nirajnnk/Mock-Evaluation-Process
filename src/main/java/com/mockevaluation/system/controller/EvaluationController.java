package com.mockevaluation.system.controller;

import com.mockevaluation.system.entity.EvaluationAssignment;
import com.mockevaluation.system.entity.EvaluationResult;
import com.mockevaluation.system.service.EvaluationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/evaluations")
@CrossOrigin(origins = "*")
public class EvaluationController {

    @Autowired
    private EvaluationService evaluationService;

    @PostMapping("/assign")
    public ResponseEntity<EvaluationAssignment> assignEvaluation(@RequestBody EvaluationAssignment assignment) {
        return ResponseEntity.ok(evaluationService.assignEvaluation(assignment));
    }

    @GetMapping("/evaluator/{id}")
    public ResponseEntity<List<EvaluationAssignment>> getEvaluatorAssignments(@PathVariable Long id) {
        return ResponseEntity.ok(evaluationService.getAssignmentsForEvaluator(id));
    }

    @GetMapping("/batch/{id}")
    public ResponseEntity<List<EvaluationAssignment>> getBatchAssignments(@PathVariable Long id) {
        return ResponseEntity.ok(evaluationService.getAssignmentsForBatch(id));
    }

    @PostMapping("/submit")
    public ResponseEntity<EvaluationResult> submitEvaluation(@RequestBody EvaluationResult result) {
        return ResponseEntity.ok(evaluationService.submitEvaluation(result));
    }

    @PostMapping("/assign-bulk")
    public ResponseEntity<?> assignBulkEvaluation(
            @RequestBody com.mockevaluation.system.dto.BulkAssignmentRequest request) {
        evaluationService.assignBulkEvaluations(request);
        return ResponseEntity.ok("Assignments created successfully");
    }

    @GetMapping("/all")
    public ResponseEntity<List<EvaluationAssignment>> getAllAssignments() {
        return ResponseEntity.ok(evaluationService.getAllAssignments());
    }
}
