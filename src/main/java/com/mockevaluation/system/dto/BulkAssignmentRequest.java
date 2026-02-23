package com.mockevaluation.system.dto;

import lombok.Data;
import java.util.List;

@Data
public class BulkAssignmentRequest {
    private List<Long> batchIds;
    private List<Long> participantIds;
    private Long technologyId;
    private Long evaluatorId;
    private Integer roundNumber;
}
