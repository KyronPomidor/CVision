package com.pbl.back.mapper.impl;

import com.pbl.back.domain.entity.Application;
import com.pbl.back.dto.application.ApplicationRequest;
import com.pbl.back.dto.application.ApplicationResponse;
import com.pbl.back.mapper.ApplicationMapper;
import com.pbl.back.domain.entity.CandidateProfile;
import com.pbl.back.repository.CandidateProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class ApplicationMapperImpl implements ApplicationMapper {
    private final CandidateProfileRepository profileRepository;

    @Override
    public Application toEntity(ApplicationRequest request) {
        return Application.builder()
                .status(request.getStatus())
                .build();
    }

    @Override
    public ApplicationResponse toResponse(Application application) {
        return ApplicationResponse.builder()
                .id(application.getId())
                .userId(application.getUser().getId())
                .email(application.getUser().getEmail())
                .profileId(profileRepository.findByUserId(application.getUser().getId())
                        .map(CandidateProfile::getId).orElse(null))
                .jobPostingId(application.getJobPosting().getId())
                .cvId(application.getCv().getId())
                .status(application.getStatus())
                .appliedAt(LocalDateTime.now())
                .build();
    }
}
