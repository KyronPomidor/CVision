package com.pbl.back.service.impl;

import com.pbl.back.domain.entity.Application;
import com.pbl.back.domain.entity.CV;
import com.pbl.back.domain.entity.JobPosting;
import com.pbl.back.domain.entity.User;
import com.pbl.back.dto.application.ApplicationRequest;
import com.pbl.back.dto.application.ApplicationResponse;
import com.pbl.back.exception.ResourceNotFoundException;
import com.pbl.back.mapper.ApplicationMapper;
import com.pbl.back.repository.ApplicationRepository;
import com.pbl.back.repository.CVRepository;
import com.pbl.back.repository.JobPostingRepository;
import com.pbl.back.service.ApplicationService;
import com.pbl.back.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private final ApplicationMapper mapper;
    private final ApplicationRepository repository;
    private final CVRepository cvRepository;
    private final JobPostingRepository jobPostingRepository;
    private final CurrentUserService currentUserService;

    @Override
    public ApplicationResponse create(ApplicationRequest request) {
        User user = currentUserService.get();

        JobPosting jobPosting = jobPostingRepository.findById(request.getJobPostingId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "JobPosting with id '" + request.getJobPostingId() + "' not found."));

        CV cv = cvRepository.findById(request.getCvId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "CV with id '" + request.getCvId() + "' not found."));
        if (!cv.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("CV not found");
        }

        Application application = mapper.toEntity(request);

        application.setUser(user);
        application.setCv(cv);
        application.setJobPosting(jobPosting);
        application.setAppliedAt(LocalDateTime.now());

        Application savedApplication = repository.save(application);

        return mapper.toResponse(savedApplication);
    }

    @Override
    public ApplicationResponse getMine() {
        Application application = repository.findByUserIdOrderByIdDesc(currentUserService.getId())
                .stream()
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Application for the authenticated user was not found."));
        return mapper.toResponse(application);
    }

    @Override
    public java.util.List<ApplicationResponse> getAllMine() {
        return repository.findByUserIdOrderByIdDesc(currentUserService.getId()).stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    public ApplicationResponse getById(Long id) {
        boolean employer = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_EMPLOYER"));
        Application application = employer
                ? getApplicationForEmployer(id)
                : getOwnedApplication(id);
        return mapper.toResponse(application);
    }

    @Override
    public ApplicationResponse update(Long id, ApplicationRequest request) {
        Application application = getOwnedApplication(id);

        application.setStatus(request.getStatus());

        return mapper.toResponse(repository.save(application));
    }

    @Override
    public void delete(Long id) {
        repository.delete(getOwnedApplication(id));
    }

    private Application getOwnedApplication(Long id) {
        Application application = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application with id '" + id + "' not found."));
        if (!application.getUser().getId().equals(currentUserService.getId())) {
            throw new ResourceNotFoundException("Application with id '" + id + "' not found.");
        }
        return application;
    }

    @Override
    public java.util.List<ApplicationResponse> getApplicantsForPosting(Long postingId) {
        JobPosting posting = jobPostingRepository.findById(postingId)
                .orElseThrow(() -> new ResourceNotFoundException("JobPosting with id '" + postingId + "' not found."));
        if (posting.getCompany().getUser() == null
                || !posting.getCompany().getUser().getId().equals(currentUserService.getId())) {
            throw new AccessDeniedException("You do not own this company.");
        }
        return repository.findByJobPostingId(postingId).stream()
                .map(mapper::toResponse)
                .toList();
    }

    private Application getApplicationForEmployer(Long id) {
        Application application = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application with id '" + id + "' not found."));
        if (application.getJobPosting().getCompany().getUser() == null
                || !application.getJobPosting().getCompany().getUser().getId().equals(currentUserService.getId())) {
            throw new AccessDeniedException("You are not authorized to view this application.");
        }
        return application;
    }
}
