package com.mockevaluation.system.repository;

import com.mockevaluation.system.entity.EvaluationResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EvaluationResultRepository extends JpaRepository<EvaluationResult, Long> {
    List<EvaluationResult> findByAssignment_BatchIdAndAssignment_TechnologyId(Long batchId, Long technologyId);

    List<EvaluationResult> findByAssignment_TechnologyId(Long technologyId);
}
