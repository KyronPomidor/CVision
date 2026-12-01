package com.pbl.back.controller;

import com.pbl.back.dto.notification.NotificationResponse;
import com.pbl.back.service.NotificationService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @PostMapping("/hire/{applicationId}")
    public NotificationResponse sendHire(@PathVariable Long applicationId) {
        return service.sendHire(applicationId);
    }

    @GetMapping("/hire/{applicationId}")
    public boolean isHireSent(@PathVariable Long applicationId) {
        return service.isHireSent(applicationId);
    }

    @GetMapping("/me")
    public List<NotificationResponse> getMine() {
        return service.getMine();
    }

    @PutMapping("/{id}/read")
    public NotificationResponse markRead(@PathVariable Long id) {
        return service.markRead(id);
    }

    @PutMapping("/me/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAllRead() {
        service.markAllRead();
    }
}
