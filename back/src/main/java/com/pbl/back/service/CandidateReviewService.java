package com.pbl.back.service;

import com.pbl.back.dto.cv.CVResponse;
import com.pbl.back.exception.ResourceNotFoundException;
import com.pbl.back.mapper.CVMapper;
import com.pbl.back.repository.CVRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CandidateReviewService {
    private final ApplicationService applicationService;
    private final CVRepository cvRepository;
    private final CVMapper cvMapper;

    @Transactional(readOnly = true)
    public CVResponse getCv(Long postingId, Long applicationId) {
        // The existing application service verifies ownership of the posting's company.
        var application = applicationService.getById(applicationId);
        if (!postingId.equals(application.getJobPostingId())) {
            throw new ResourceNotFoundException("Application not found.");
        }
        var cv = cvRepository.findById(application.getCvId())
                .orElseThrow(() -> new ResourceNotFoundException("CV not found."));
        return cvMapper.toResponse(cv);
    }
}
