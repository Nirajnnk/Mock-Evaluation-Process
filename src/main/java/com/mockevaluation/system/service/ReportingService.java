package com.mockevaluation.system.service;

import com.mockevaluation.system.entity.EvaluationResult;
import com.mockevaluation.system.repository.EvaluationResultRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReportingService {

    @Autowired
    private EvaluationResultRepository resultRepository;

    public List<EvaluationResult> getBatchTechReport(Long batchId, Long techId) {
        return resultRepository.findByAssignment_BatchIdAndAssignment_TechnologyId(batchId, techId);
    }

    public Map<Integer, Double> getAverageScorePerRound(Long techId) {
        List<EvaluationResult> results = resultRepository.findByAssignment_TechnologyId(techId);
        return results.stream()
                .collect(Collectors.groupingBy(
                        res -> res.getAssignment().getRoundNumber(),
                        Collectors.averagingInt(EvaluationResult::getScore)));
    }

    public String generateCsvReport(Long batchId, Long techId) {
        List<EvaluationResult> results = getBatchTechReport(batchId, techId);
        StringBuilder csv = new StringBuilder();
        csv.append("Participant,Evaluator,Round,Score,Comments\n");

        for (EvaluationResult res : results) {
            csv.append(res.getAssignment().getParticipant().getName()).append(",");
            csv.append(res.getAssignment().getEvaluator().getName()).append(",");
            csv.append(res.getAssignment().getRoundNumber()).append(",");
            csv.append(res.getScore()).append(",");
            csv.append("\"").append(res.getComments()).append("\"\n");
        }
        return csv.toString();
    }
}
