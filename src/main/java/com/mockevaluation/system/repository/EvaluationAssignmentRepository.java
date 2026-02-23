package com.mockevaluation.system.repository;

import com.mockevaluation.system.entity.EvaluationAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EvaluationAssignmentRepository extends JpaRepository<EvaluationAssignment, Long> {
    List<EvaluationAssignment> findByEvaluatorId(Long evaluatorId);

    List<EvaluationAssignment> findByParticipantId(Long participantId);

    List<EvaluationAssignment> findByBatchId(Long batchId);

    List<EvaluationAssignment> findByTechnologyId(Long technologyId);
}
