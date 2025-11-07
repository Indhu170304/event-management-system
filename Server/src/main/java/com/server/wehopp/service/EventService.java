package com.server.wehopp.service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.server.wehopp.entity.Event;
import com.server.wehopp.repository.EventRepository;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private TicketService ticketService;

    private static final Logger logger = LoggerFactory.getLogger(EventService.class);

    public Event create(Event e) {
        if (e.getCreatedAt() == null) {
            e.setCreatedAt(Instant.now());
        }
        e.setUpdatedAt(Instant.now());
        Event saved = eventRepository.save(e);
        logger.info("Event created id={} name={} organizerId={}", saved.getId(), saved.getEventName(), saved.getOrganizerId());
        return saved;
    }

    public Event update(Long id, Event incoming) {
        return eventRepository.findById(id).map(existing -> {

            existing.setEventName(incoming.getEventName());
            existing.setStartDate(incoming.getStartDate());
            existing.setStartTime(incoming.getStartTime());
            existing.setEndDate(incoming.getEndDate());
            existing.setEndTime(incoming.getEndTime());
            existing.setDescription(incoming.getDescription());
            existing.setLocation(incoming.getLocation());
            existing.setCategory(incoming.getCategory());
            existing.setLocationType(incoming.getLocationType());
            existing.setTicketPrice(incoming.getTicketPrice());
            existing.setCapacityValue(incoming.getCapacityValue());
            existing.setOrganizerId(incoming.getOrganizerId());
            existing.setOrganizer(incoming.getOrganizer());
            existing.setImageData(incoming.getImageData());

            existing.setTicketsSold(incoming.getTicketsSold());
            existing.setUpdatedAt(Instant.now());
            Event saved = eventRepository.save(existing);

            List<String> userIds = ticketService.findUserIdsByEventId(saved.getId());
            logger.debug("Event update triggers {} notifications eventId={}", userIds.size(), saved.getId());
            for (String uid : userIds) {
                notificationService.eventUpdated(uid, String.valueOf(saved.getId()), saved.getEventName());
            }
            logger.info("Event updated id={}", saved.getId());
            return saved;
        }).orElseThrow(() -> new RuntimeException("Event not found"));
    }

    public Event partialUpdate(Long id, Event incoming) {
        return eventRepository.findById(id).map(existing -> {
            boolean meaningfulChanged = false;
            if (incoming.getEventName() != null) { meaningfulChanged |= !incoming.getEventName().equals(existing.getEventName()); existing.setEventName(incoming.getEventName()); }
            if (incoming.getStartDate() != null) { meaningfulChanged |= !incoming.getStartDate().equals(existing.getStartDate()); existing.setStartDate(incoming.getStartDate()); }
            if (incoming.getStartTime() != null) { meaningfulChanged |= !incoming.getStartTime().equals(existing.getStartTime()); existing.setStartTime(incoming.getStartTime()); }
            if (incoming.getEndDate() != null) { meaningfulChanged |= !incoming.getEndDate().equals(existing.getEndDate()); existing.setEndDate(incoming.getEndDate()); }
            if (incoming.getEndTime() != null) { meaningfulChanged |= !incoming.getEndTime().equals(existing.getEndTime()); existing.setEndTime(incoming.getEndTime()); }
            if (incoming.getDescription() != null) { meaningfulChanged |= !incoming.getDescription().equals(existing.getDescription()); existing.setDescription(incoming.getDescription()); }
            if (incoming.getLocation() != null) { meaningfulChanged |= !incoming.getLocation().equals(existing.getLocation()); existing.setLocation(incoming.getLocation()); }
            if (incoming.getCategory() != null) { meaningfulChanged |= !incoming.getCategory().equals(existing.getCategory()); existing.setCategory(incoming.getCategory()); }
            if (incoming.getLocationType() != null) { meaningfulChanged |= !incoming.getLocationType().equals(existing.getLocationType()); existing.setLocationType(incoming.getLocationType()); }
            if (incoming.getTicketPrice() > 0) {
                meaningfulChanged |= (incoming.getTicketPrice() != existing.getTicketPrice());
                existing.setTicketPrice(incoming.getTicketPrice());
            }
            if (incoming.getCapacityValue() > 0) {
                meaningfulChanged |= (incoming.getCapacityValue() != existing.getCapacityValue());
                existing.setCapacityValue(incoming.getCapacityValue());
                }
            if (incoming.getOrganizerId() != null) existing.setOrganizerId(incoming.getOrganizerId());
            if (incoming.getOrganizer() != null) existing.setOrganizer(incoming.getOrganizer());
            if (incoming.getImageData() != null) { meaningfulChanged |= !incoming.getImageData().equals(existing.getImageData()); existing.setImageData(incoming.getImageData()); }
            if (incoming.getTicketsSold() != null) existing.setTicketsSold(incoming.getTicketsSold());
            if (incoming.getCreatedAt() != null) existing.setCreatedAt(incoming.getCreatedAt());
            existing.setUpdatedAt(Instant.now());
            Event saved = eventRepository.save(existing);

            if (meaningfulChanged) {
                List<String> userIds = ticketService.findUserIdsByEventId(saved.getId());
                logger.debug("Event partialUpdate triggers {} notifications eventId={}", userIds.size(), saved.getId());
                for (String uid : userIds) {
                    notificationService.eventUpdated(uid, String.valueOf(saved.getId()), saved.getEventName());
                }
            }
            logger.info("Event partially updated id={}", saved.getId());
            return saved;
        }).orElseThrow(() -> new RuntimeException("Event not found"));
    }

    public Optional<Event> getById(Long id) {
        return eventRepository.findById(id);
    }

    public List<Event> getAll() {
        return eventRepository.findAll().stream()
                .filter(e -> e.getStatus() == null || !"CANCELLED".equals(e.getStatus()))
                .toList();
    }

    public List<Event> getByOrganizer(String organizerId) {
        return eventRepository.findByOrganizerId(organizerId); 
    }

    public List<Event> getByIds(Iterable<Long> ids) {
        return eventRepository.findAllById(ids);
    }

    @Transactional
    public void delete(Long id) {
        logger.warn("Event delete id={}", id);
        Event existing = eventRepository.findById(id).orElseThrow(() -> new java.util.NoSuchElementException("Event not found"));
        Integer sold = existing.getTicketsSold();
        if (sold != null && sold > 0) {
            throw new IllegalArgumentException("Cannot delete event with existing bookings. Cancel instead.");
        }
        eventRepository.delete(existing);
        logger.info("Event deleted id={}", id);
    }

    public Event cancel(Long id) {
        return eventRepository.findById(id).map(existing -> {
            existing.setStatus("CANCELLED");
            existing.setCancelledAt(Instant.now());
            Event saved = eventRepository.save(existing);
            List<String> userIds = ticketService.findUserIdsByEventId(saved.getId());
            logger.debug("Event cancel triggers {} notifications eventId={}", userIds.size(), saved.getId());
            for (String uid : userIds) {
                notificationService.eventCancelled(uid, String.valueOf(saved.getId()), saved.getEventName());
            }
            logger.info("Event cancelled id={}", saved.getId());
            return saved;
        }).orElseThrow(() -> new RuntimeException("Event not found"));
    }
}
