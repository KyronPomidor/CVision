package com.pbl.back.service;

import com.pbl.back.domain.entity.*;
import com.pbl.back.dto.application.ApplicationResponse;
import com.pbl.back.dto.cv.CVResponse;
import com.pbl.back.exception.ResourceNotFoundException;
import com.pbl.back.mapper.ApplicationMapper;
import com.pbl.back.mapper.CVMapper;
import com.pbl.back.repository.*;
import com.pbl.back.service.impl.ApplicationServiceImpl;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CandidateReviewServiceTest {
    @AfterEach
    void clearContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void onlyThePostingOwnerCanReadTheCvAndThePostingMustMatch() {
        var applications = mock(ApplicationRepository.class);
        var cvs = mock(CVRepository.class);
        var applicationMapper = mock(ApplicationMapper.class);
        var cvMapper = mock(CVMapper.class);
        var currentUser = mock(CurrentUserService.class);
        var applicationService = new ApplicationServiceImpl(applicationMapper, applications, cvs,
                mock(JobPostingRepository.class), currentUser);
        var service = new CandidateReviewService(applicationService, cvs, cvMapper);
        var posting = JobPosting.builder().id(2L).company(Company.builder()
                .user(User.builder().id(10L).build()).build()).build();
        var application = Application.builder().id(3L).jobPosting(posting).build();
        when(applications.findById(3L)).thenReturn(Optional.of(application));
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                "employer", null, List.of(new SimpleGrantedAuthority("ROLE_EMPLOYER"))));
        when(currentUser.getId()).thenReturn(11L);
        assertThrows(AccessDeniedException.class, () -> service.getCv(2L, 3L));
        verifyNoInteractions(cvs);

        when(currentUser.getId()).thenReturn(10L);
        when(applicationMapper.toResponse(application)).thenReturn(ApplicationResponse.builder()
                .id(3L).jobPostingId(2L).cvId(4L).build());
        assertThrows(ResourceNotFoundException.class, () -> service.getCv(99L, 3L));
        verifyNoInteractions(cvs);

        var cv = CV.builder().id(4L).build();
        var response = CVResponse.builder().id(4L).build();
        when(cvs.findById(4L)).thenReturn(Optional.of(cv));
        when(cvMapper.toResponse(cv)).thenReturn(response);
        assertSame(response, service.getCv(2L, 3L));
    }
}
