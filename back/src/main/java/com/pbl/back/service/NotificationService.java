package com.pbl.back.service;

import com.pbl.back.dto.notification.NotificationResponse;
import java.util.List;

public interface NotificationService {
    NotificationResponse sendHire(Long applicationId);
    boolean isHireSent(Long applicationId);
    List<NotificationResponse> getMine();
    NotificationResponse markRead(Long id);
    void markAllRead();
}
