package com.server.wehopp.scheduler;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.server.wehopp.entity.Event;
import com.server.wehopp.repository.EventRepository;
import com.server.wehopp.service.NotificationService;
import com.server.wehopp.service.FeedbackService;
import com.server.wehopp.service.TicketService;

@Component
public class NotificationScheduler {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private FeedbackService feedbackService;

    @Autowired
    private TicketService ticketService;

    private static final Logger logger = LoggerFactory.getLogger(NotificationScheduler.class);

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

    // Run every 1 minutes (configurable); fire only at T-24h and T-1h windows
    @Scheduled(fixedDelayString = "${notifications.scheduler.fixedDelay:60000}")
    public void sendTimeBasedNotifications() {
        Instant now = Instant.now();

        logger.debug("Scheduler tick sendTimeBasedNotifications at {}", now);
        List<Event> events = eventRepository.findAll();
        for (Event ev : events) {
            Instant start = toInstant(ev.getStartDate(), ev.getStartTime());
            if (start == null) continue;

             List<String> userIds = ticketService.findUserIdsByEventId(ev.getId());
            String eventId = String.valueOf(ev.getId());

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
                    logger.info("Sent organizer 24h reminder organizerId={} eventId={}", orgId, eventId);
                }
                if (t1Window && !notificationService.exists(orgId, "ORG_REMINDER_T1H", orgLink)) {
                    notificationService.orgStartingIn1h(orgId, eventId, ev.getEventName());
                    logger.info("Sent organizer 1h reminder organizerId={} eventId={}", orgId, eventId);
                }
                // If any feedback exists, notify organizer once
                if (feedbackService.hasAnyFeedback(ev.getId()) && !notificationService.exists(orgId, "ORG_FEEDBACK_RECEIVED", orgLink)) {
                    notificationService.orgFeedbackReceived(orgId, eventId, ev.getEventName());
                    logger.info("Notified organizer about feedback organizerId={} eventId={}", orgId, eventId);
                }
            }
        }
    }

  @Scheduled(fixedDelay = 60000) // 1 hour
    public void sendFeedbackReminders() {
        Instant now = Instant.now();
        logger.debug("Scheduler tick sendFeedbackReminders at {}", now);
        List<Event> allEvents = eventRepository.findAll();

        for (Event event : allEvents) {
            Instant eventEnd = toInstant(event.getEndDate(), event.getEndTime());
            if (eventEnd == null) continue;

            Duration timeSinceEnd = Duration.between(eventEnd, now);
            if (timeSinceEnd.toHours() >= 1 && timeSinceEnd.toHours() <= 24) {
                
                List<String> userIds = ticketService.findUserIdsByEventId(event.getId());
                String eventIdStr = String.valueOf(event.getId()); // Get eventId as String

                for (String userId : userIds) {
                    
                    // ✅ FIX: Parse userId to Long for the feedback check.
                    boolean hasFeedback = feedbackService.hasFeedback(Long.parseLong(userId), event.getId());
                    
                    // ✅ FIX: Pass eventId as a String.
                    boolean reminderExists = notificationService.existsForEvent(userId, "FEEDBACK_REMINDER", eventIdStr);
                    
                    if (!hasFeedback && !reminderExists) {
                        notificationService.feedbackReminder(userId, eventIdStr, event.getEventName());
                        logger.info("Sent feedback reminder userId={} eventId={}", userId, eventIdStr);
                    }
                }
            }
        }
    }
}
