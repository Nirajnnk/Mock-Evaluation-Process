package com.mockevaluation.system.service;

import com.mockevaluation.system.entity.*;
import com.mockevaluation.system.repository.EvaluationAssignmentRepository;
import com.mockevaluation.system.repository.EvaluationResultRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EvaluationService {

    @Autowired
    private EvaluationAssignmentRepository assignmentRepository;

    @Autowired
    private EvaluationResultRepository resultRepository;

    @Transactional
    public EvaluationAssignment assignEvaluation(EvaluationAssignment assignment) {
        assignment.setStatus(EvaluationAssignment.Status.PENDING);
        // Validation logic can go here (e.g., check if users exist, roles correct)
        return assignmentRepository.save(assignment);
    }

    public List<EvaluationAssignment> getAssignmentsForEvaluator(Long evaluatorId) {
        return assignmentRepository.findByEvaluatorId(evaluatorId);
    }

    public List<EvaluationAssignment> getAssignmentsForParticipant(Long participantId) {
        return assignmentRepository.findByParticipantId(participantId);
    }

    public List<EvaluationAssignment> getAssignmentsForBatch(Long batchId) {
        return assignmentRepository.findByBatchId(batchId);
    }

    @Transactional
    public EvaluationResult submitEvaluation(EvaluationResult result) {
        EvaluationAssignment assignment = result.getAssignment();
        if (assignment == null || assignment.getId() == null) {
            throw new RuntimeException("Assignment ID is required");
        }

        EvaluationAssignment existingAssignment = assignmentRepository.findById(assignment.getId())
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        existingAssignment.setStatus(EvaluationAssignment.Status.COMPLETED);
        assignmentRepository.save(existingAssignment);

        result.setAssignment(existingAssignment);
        return resultRepository.save(result);
    }

    public List<EvaluationAssignment> getAllAssignments() {
        return assignmentRepository.findAll();
    }

    @Transactional
    public void assignBulkEvaluations(com.mockevaluation.system.dto.BulkAssignmentRequest request) {
        // Fetch entities once to ensure they exist (omitted for brevity, relying on
        // IDs)
        // ideally you'd fetch Technology and Evaluator here

        // Iterate over batches and participants
        for (Long batchId : request.getBatchIds()) {
            for (Long participantId : request.getParticipantIds()) {
                EvaluationAssignment assignment = new EvaluationAssignment();

                Batch batch = new Batch();
                batch.setId(batchId);
                assignment.setBatch(batch);

                User participant = new User();
                participant.setId(participantId);
                assignment.setParticipant(participant);

                User evaluator = new User();
                evaluator.setId(request.getEvaluatorId());
                assignment.setEvaluator(evaluator);

                Technology tech = new Technology();
                tech.setId(request.getTechnologyId());
                assignment.setTechnology(tech);

                assignment.setRoundNumber(request.getRoundNumber());
                assignment.setStatus(EvaluationAssignment.Status.PENDING);

                assignmentRepository.save(assignment);
            }
        }
    }
}
