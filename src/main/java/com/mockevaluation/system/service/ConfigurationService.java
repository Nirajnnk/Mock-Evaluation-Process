package com.mockevaluation.system.service;

import com.mockevaluation.system.entity.Batch;
import com.mockevaluation.system.entity.RoundConfig;
import com.mockevaluation.system.entity.Technology;
import com.mockevaluation.system.repository.BatchRepository;
import com.mockevaluation.system.repository.RoundConfigRepository;
import com.mockevaluation.system.repository.TechnologyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ConfigurationService {

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private TechnologyRepository technologyRepository;

    @Autowired
    private RoundConfigRepository roundConfigRepository;

    // Batch Operations
    public Batch createBatch(Batch batch) {
        return batchRepository.save(batch);
    }

    public List<Batch> getAllBatches() {
        return batchRepository.findAll();
    }

    @Autowired
    private com.mockevaluation.system.repository.EvaluationAssignmentRepository evaluationAssignmentRepository;

    public void deleteBatch(Long id) {
        if (!evaluationAssignmentRepository.findByBatchId(id).isEmpty()) {
            throw new com.mockevaluation.system.exception.ResourceInUseException(
                    "Cannot delete Batch: It has associated evaluation assignments.");
        }
        batchRepository.deleteById(id);
    }

    public Batch getBatchById(Long id) {
        return batchRepository.findById(id).orElse(null);
    }

    // Technology Operations
    public Technology createTechnology(Technology technology) {
        return technologyRepository.save(technology);
    }

    public List<Technology> getAllTechnologies() {
        return technologyRepository.findAll();
    }

    public void deleteTechnology(Long id) {
        if (!roundConfigRepository.findByTechnologyId(id).isEmpty()) {
            throw new com.mockevaluation.system.exception.ResourceInUseException(
                    "Cannot delete Technology: It has Round Configurations.");
        }
        if (!evaluationAssignmentRepository.findByTechnologyId(id).isEmpty()) {
            throw new com.mockevaluation.system.exception.ResourceInUseException(
                    "Cannot delete Technology: It has associated evaluation assignments.");
        }
        technologyRepository.deleteById(id);
    }

    // Round Config Operations
    public RoundConfig configureRound(RoundConfig roundConfig) {
        return roundConfigRepository.save(roundConfig);
    }

    public List<RoundConfig> getRoundsByTechnology(Long technologyId) {
        return roundConfigRepository.findByTechnologyId(technologyId);
    }
}
