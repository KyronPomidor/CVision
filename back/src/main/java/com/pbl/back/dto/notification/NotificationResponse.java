package com.pbl.back.dto.notification;

import lombok.Builder;
import lombok.Getter;
import java.time.LocalDateTime;

@Getter
@Builder
public class NotificationResponse {
    private Long id;
    private Long companyId;
    private String companyName;
    private String employerEmail;
    private String message;
    private LocalDateTime createdAt;
    private boolean read;
}
