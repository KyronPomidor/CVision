package com.pbl.back.service;

import com.pbl.back.domain.entity.CandidateProfile;
import com.pbl.back.domain.entity.User;
import com.pbl.back.domain.enums.Role;
import com.pbl.back.dto.candidateprofile.CandidateProfileRequest;
import com.pbl.back.mapper.ProfileSkillMapper;
import com.pbl.back.mapper.impl.CandidateProfileMapperImpl;
import com.pbl.back.repository.*;
import com.pbl.back.service.impl.CandidateProfileServiceImpl;
import org.junit.jupiter.api.Test;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ProfileSettingsTest {
    @Test
    void employerUsesExistingProfileAndPhoneRoundTripsWithoutChangingAccountRole() {
        var repository = mock(CandidateProfileRepository.class);
        var currentUser = mock(CurrentUserService.class);
        var user = User.builder().id(7L).accountName("Original account").role(Role.EMPLOYER).build();
        when(currentUser.get()).thenReturn(user);
        when(currentUser.getId()).thenReturn(7L);
        when(repository.save(any())).thenAnswer(invocation -> {
            CandidateProfile profile = invocation.getArgument(0);
            profile.setId(20L);
            return profile;
        });
        var skills = mock(ProfileSkillRepository.class);
        when(skills.findByProfileId(20L)).thenReturn(List.of());
        var service = new CandidateProfileServiceImpl(repository, new CandidateProfileMapperImpl(),
                mock(ApplicationRepository.class), skills, mock(ProfileSkillMapper.class), currentUser,
                mock(ImageStorageService.class));
        var request = new CandidateProfileRequest();
        request.setName("Recruiter name");
        request.setPhone("+373 69123456");
        request.setLocation("Chisinau");
        var created = service.create(request);
        assertEquals("+373 69123456", created.getPhone());
        var profile = CandidateProfile.builder().id(20L).user(user).name(created.getName())
                .phone(created.getPhone()).location(created.getLocation()).build();
        when(repository.findByUserId(7L)).thenReturn(Optional.of(profile));
        assertEquals(created.getPhone(), service.getMe().getPhone());
        request.setName("Updated recruiter");
        request.setPhone("");
        request.setLocation("");
        var updated = service.updateMe(request);
        assertEquals("Updated recruiter", updated.getName());
        assertEquals("", updated.getPhone());
        assertEquals("", updated.getLocation());
        assertEquals(Role.EMPLOYER, user.getRole());
        assertEquals("Original account", user.getAccountName());
    }
}
