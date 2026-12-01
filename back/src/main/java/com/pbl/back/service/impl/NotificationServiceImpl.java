package com.pbl.back.service.impl;

import com.pbl.back.domain.entity.Company;
import com.pbl.back.domain.entity.Notification;
import com.pbl.back.dto.notification.NotificationResponse;
import com.pbl.back.exception.ResourceNotFoundException;
import com.pbl.back.repository.CompanyRepository;
import com.pbl.back.repository.NotificationRepository;
import com.pbl.back.repository.UserRepository;
import com.pbl.back.service.ApplicationService;
import com.pbl.back.service.CurrentUserService;
import com.pbl.back.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {
    private final NotificationRepository repository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final ApplicationService applicationService;
    private final CurrentUserService currentUserService;

    @Override
    @Transactional
    public NotificationResponse sendHire(Long applicationId) {
        var employer = userRepository.findWithLockById(currentUserService.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        // Reuse the application's ownership check; the employer cannot choose arbitrary recipients.
        var application = applicationService.getById(applicationId);
        Company company = getCompany();
        var existing = repository.findByCompanyIdAndRecipientId(company.getId(), application.getUserId());
        if (existing.isPresent()) return toResponse(existing.get());
        Notification notification = Notification.builder()
                .recipientId(application.getUserId()).companyId(company.getId())
                .companyName(company.getName()).employerEmail(employer.getEmail())
                .message(company.getName() + " is interested in your profile. Contact us: " + employer.getEmail())
                .createdAt(LocalDateTime.now()).read(false).build();
        return toResponse(repository.save(notification));
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isHireSent(Long applicationId) {
        var application = applicationService.getById(applicationId);
        return repository.findByCompanyIdAndRecipientId(getCompany().getId(), application.getUserId()).isPresent();
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationResponse> getMine() {
        return repository.findByRecipientIdOrderByIdDesc(currentUserService.getId()).stream()
                .map(this::toResponse).toList();
    }

    @Override
    @Transactional
    public NotificationResponse markRead(Long id) {
        Notification notification = repository.findByIdAndRecipientId(id, currentUserService.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        notification.setRead(true);
        return toResponse(repository.save(notification));
    }

    @Override
    @Transactional
    public void markAllRead() {
        var notifications = repository.findByRecipientIdOrderByIdDesc(currentUserService.getId());
        notifications.forEach(notification -> notification.setRead(true));
        repository.saveAll(notifications);
    }

    private Company getCompany() {
        return companyRepository.findByUserId(currentUserService.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found."));
    }

    private NotificationResponse toResponse(Notification notification) {
        return NotificationResponse.builder().id(notification.getId()).companyId(notification.getCompanyId())
                .companyName(notification.getCompanyName()).employerEmail(notification.getEmployerEmail())
                .message(notification.getCompanyName() + " is interested in your profile. Contact us: " + notification.getEmployerEmail())
                .createdAt(notification.getCreatedAt())
                .read(notification.isRead()).build();
    }
}
