package com.pbl.back.controller;

import com.pbl.back.dto.cv.CVResponse;
import com.pbl.back.service.CandidateReviewService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/postings/{postingId}/applicants/{applicationId}")
public class CandidateReviewController {
    private final CandidateReviewService service;

    public CandidateReviewController(CandidateReviewService service) {
        this.service = service;
    }

    @GetMapping("/cv")
    public CVResponse getCv(@PathVariable Long postingId, @PathVariable Long applicationId) {
        return service.getCv(postingId, applicationId);
    }
}
