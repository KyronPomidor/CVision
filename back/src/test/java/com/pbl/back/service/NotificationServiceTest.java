package com.pbl.back.service;

import com.pbl.back.domain.entity.Company;
import com.pbl.back.domain.entity.User;
import com.pbl.back.domain.enums.Role;
import com.pbl.back.dto.application.ApplicationResponse;
import com.pbl.back.exception.ResourceNotFoundException;
import com.pbl.back.repository.CompanyRepository;
import com.pbl.back.repository.NotificationRepository;
import com.pbl.back.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:notification-test;DB_CLOSE_DELAY=-1")
class NotificationServiceTest {
    @Autowired private NotificationService service;
    @Autowired private NotificationRepository notifications;
    @Autowired private UserRepository users;
    @Autowired private CompanyRepository companies;
    @MockitoBean private CurrentUserService currentUser;
    @MockitoBean private ApplicationService applications;
    private User employer;
    private Long recipientId;
    private Company company;

    @BeforeEach
    void setUp() {
        employer = users.save(User.builder().accountName("Recruiter")
                .email(UUID.randomUUID() + "@example.test").password("test")
                .role(Role.EMPLOYER).createdAt(LocalDateTime.now()).build());
        recipientId = users.save(User.builder().accountName("Candidate")
                .email(UUID.randomUUID() + "@example.test").password("test")
                .role(Role.EMPLOYEE).createdAt(LocalDateTime.now()).build()).getId();
        company = companies.save(Company.builder().user(employer).name("Test company").build());
        when(currentUser.getId()).thenReturn(employer.getId());
    }

    @Test
    void oneCompanyCanOnlySendOnceAcrossDifferentApplicationsAndOnlyRecipientCanRead() {
        when(applications.getById(1L)).thenReturn(ApplicationResponse.builder().userId(recipientId).build());
        when(applications.getById(2L)).thenReturn(ApplicationResponse.builder().userId(recipientId).build());
        var first = service.sendHire(1L);
        assertEquals(first.getId(), service.sendHire(2L).getId());
        assertTrue(service.isHireSent(2L));
        assertEquals(1, notifications.findByRecipientIdOrderByIdDesc(recipientId).size());
        assertEquals(company.getName(), first.getCompanyName());
        assertEquals(employer.getEmail(), first.getEmployerEmail());
        assertTrue(first.getMessage().contains(employer.getEmail()));
        assertTrue(service.getMine().isEmpty());
        assertThrows(ResourceNotFoundException.class, () -> service.markRead(first.getId()));
        when(currentUser.getId()).thenReturn(recipientId);
        var stored = notifications.findById(first.getId()).orElseThrow();
        stored.setMessage("Legacy message");
        notifications.save(stored);
        assertEquals(company.getName() + " is interested in your profile. Contact us: " + employer.getEmail(),
                service.getMine().getFirst().getMessage());
        assertFalse(service.getMine().getFirst().isRead());
        assertTrue(service.markRead(first.getId()).isRead());
        service.markAllRead();
        assertTrue(service.getMine().getFirst().isRead());
    }

    @Test
    void forbiddenApplicationCannotCreateANotification() {
        when(applications.getById(3L)).thenThrow(new AccessDeniedException("Not your company"));
        assertThrows(AccessDeniedException.class, () -> service.sendHire(3L));
        assertTrue(notifications.findByRecipientIdOrderByIdDesc(recipientId).isEmpty());
    }

    @Test
    void simultaneousRequestsCreateOneNotification() throws Exception {
        when(applications.getById(4L)).thenReturn(ApplicationResponse.builder().userId(recipientId).build());
        var start = new CountDownLatch(1);
        try (var executor = Executors.newFixedThreadPool(2)) {
            var first = executor.submit(() -> { start.await(); return service.sendHire(4L); });
            var second = executor.submit(() -> { start.await(); return service.sendHire(4L); });
            start.countDown();
            assertEquals(first.get(15, TimeUnit.SECONDS).getId(), second.get(15, TimeUnit.SECONDS).getId());
        }
        assertEquals(1, notifications.findByRecipientIdOrderByIdDesc(recipientId).size());
    }
}
