package com.mockevaluation.system.repository;

import com.mockevaluation.system.entity.RoundConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RoundConfigRepository extends JpaRepository<RoundConfig, Long> {
    List<RoundConfig> findByTechnologyId(Long technologyId);
}
