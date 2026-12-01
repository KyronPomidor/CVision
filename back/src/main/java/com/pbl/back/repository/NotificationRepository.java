package com.pbl.back.repository;

import com.pbl.back.domain.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientIdOrderByIdDesc(Long recipientId);
    Optional<Notification> findByCompanyIdAndRecipientId(Long companyId, Long recipientId);
    Optional<Notification> findByIdAndRecipientId(Long id, Long recipientId);
}
