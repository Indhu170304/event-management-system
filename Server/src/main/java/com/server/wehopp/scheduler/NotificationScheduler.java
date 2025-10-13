package com.server.wehopp.scheduler;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.server.wehopp.entity.Event;
import com.server.wehopp.repository.EventRepository;
import com.server.wehopp.service.NotificationService;
import com.server.wehopp.integration.JsonServerClient;

@Component
public class NotificationScheduler {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private JsonServerClient jsonServerClient;

    private static Instant toInstant(String date, String time) {
        if (date == null || time == null) return null;
        try {
            LocalDate d = LocalDate.parse(date);
            LocalTime t = LocalTime.parse(time);
            LocalDateTime ldt = LocalDateTime.of(d, t);
            return ldt.atZone(ZoneId.systemDefault()).toInstant();
        } catch (Exception e) {
            return null;
        }
    }

    private static boolean isWithinWindow(Instant now, Instant target, Duration window) {
        if (target == null) return false;
        Duration diff = Duration.between(now, target).abs();
        return diff.compareTo(window) <= 0 && now.isBefore(target);
    }

    // Run every 15 minutes (configurable); fire only at T-24h and T-1h windows
    @Scheduled(fixedDelayString = "${notifications.scheduler.fixedDelay:900000}")
    public void sendTimeBasedNotifications() {
        Instant now = Instant.now();

        List<Event> events = eventRepository.findAll();
        for (Event ev : events) {
            Instant start = toInstant(ev.getStartDate(), ev.getStartTime());
            if (start == null) continue;

            List<String> userIds = jsonServerClient.getUserIdsByEventId(ev.getId());
            String eventId = String.valueOf(ev.getId());

            // Use a tight 2-minute window (scheduler runs each minute in QA)
            boolean t24Window = isWithinWindow(now, start.minus(Duration.ofHours(24)), Duration.ofMinutes(2));
            boolean t1Window  = isWithinWindow(now, start.minus(Duration.ofHours(1)),  Duration.ofMinutes(2));

            for (String uid : userIds) {
                String link = "/event/" + eventId;
                if (t24Window && !notificationService.exists(uid, "REMINDER_T24H", link)) {
                    notificationService.startingSoon24h(uid, eventId, ev.getEventName());
                }
                if (t1Window && !notificationService.exists(uid, "REMINDER_T1H", link)) {
                    notificationService.startingSoon1h(uid, eventId, ev.getEventName());
                }
            }

            // Organizer side reminders
            String orgId = ev.getOrganizerId();
            if (orgId != null) {
                String orgLink = "/organizer/event/" + eventId + "/analytics";
                if (t24Window && !notificationService.exists(orgId, "ORG_REMINDER_T24H", orgLink)) {
                    notificationService.orgStartingSoon(orgId, eventId, ev.getEventName());
                }
                if (t1Window && !notificationService.exists(orgId, "ORG_REMINDER_T1H", orgLink)) {
                    notificationService.orgStartingIn1h(orgId, eventId, ev.getEventName());
                }
                // If any feedback exists, notify organizer once
                if (jsonServerClient.hasAnyFeedback(ev.getId()) && !notificationService.exists(orgId, "ORG_FEEDBACK_RECEIVED", orgLink)) {
                    notificationService.orgFeedbackReceived(orgId, eventId, ev.getEventName());
                }
            }
        }
    }
}
