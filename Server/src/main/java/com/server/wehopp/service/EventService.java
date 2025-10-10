package com.server.wehopp.service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.server.wehopp.entity.Event;
import com.server.wehopp.repository.EventRepository;
import com.server.wehopp.integration.JsonServerClient;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private JsonServerClient jsonServerClient;

    public Event create(Event e) {
        if (e.getCreatedAt() == null) {
            e.setCreatedAt(Instant.now());
        }
        e.setUpdatedAt(Instant.now());
        return eventRepository.save(e);
    }

    public Event update(Long id, Event incoming) {
        return eventRepository.findById(id).map(existing -> {
            // Merge selected fields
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
            // runtime fields
            existing.setTicketsSold(incoming.getTicketsSold());
            existing.setIsRegistered(incoming.getIsRegistered());
            existing.setUpdatedAt(Instant.now());
            Event saved = eventRepository.save(existing);

            // Organizer full update: notify all ticket holders
            List<String> userIds = jsonServerClient.getUserIdsByEventId(saved.getId());
            for (String uid : userIds) {
                notificationService.eventUpdated(uid, String.valueOf(saved.getId()), saved.getEventName());
            }
            return saved;
        }).orElseThrow(() -> new RuntimeException("Event not found"));
    }

    public Event partialUpdate(Long id, Event incoming) {
        return eventRepository.findById(id).map(existing -> {
            boolean meaningfulChanged = false;
            // Only update non-null values from incoming
            if (incoming.getEventName() != null) { meaningfulChanged |= !incoming.getEventName().equals(existing.getEventName()); existing.setEventName(incoming.getEventName()); }
            if (incoming.getStartDate() != null) { meaningfulChanged |= !incoming.getStartDate().equals(existing.getStartDate()); existing.setStartDate(incoming.getStartDate()); }
            if (incoming.getStartTime() != null) { meaningfulChanged |= !incoming.getStartTime().equals(existing.getStartTime()); existing.setStartTime(incoming.getStartTime()); }
            if (incoming.getEndDate() != null) { meaningfulChanged |= !incoming.getEndDate().equals(existing.getEndDate()); existing.setEndDate(incoming.getEndDate()); }
            if (incoming.getEndTime() != null) { meaningfulChanged |= !incoming.getEndTime().equals(existing.getEndTime()); existing.setEndTime(incoming.getEndTime()); }
            if (incoming.getDescription() != null) { meaningfulChanged |= !incoming.getDescription().equals(existing.getDescription()); existing.setDescription(incoming.getDescription()); }
            if (incoming.getLocation() != null) { meaningfulChanged |= !incoming.getLocation().equals(existing.getLocation()); existing.setLocation(incoming.getLocation()); }
            if (incoming.getCategory() != null) { meaningfulChanged |= !incoming.getCategory().equals(existing.getCategory()); existing.setCategory(incoming.getCategory()); }
            if (incoming.getLocationType() != null) { meaningfulChanged |= !incoming.getLocationType().equals(existing.getLocationType()); existing.setLocationType(incoming.getLocationType()); }
            if (incoming.getTicketPrice() != null) { meaningfulChanged |= !incoming.getTicketPrice().equals(existing.getTicketPrice()); existing.setTicketPrice(incoming.getTicketPrice()); }
            if (incoming.getCapacityValue() != null) { meaningfulChanged |= !incoming.getCapacityValue().equals(existing.getCapacityValue()); existing.setCapacityValue(incoming.getCapacityValue()); }
            if (incoming.getOrganizerId() != null) existing.setOrganizerId(incoming.getOrganizerId());
            if (incoming.getOrganizer() != null) existing.setOrganizer(incoming.getOrganizer());
            if (incoming.getImageData() != null) { meaningfulChanged |= !incoming.getImageData().equals(existing.getImageData()); existing.setImageData(incoming.getImageData()); }
            // Runtime fields should not trigger notifications
            if (incoming.getTicketsSold() != null) existing.setTicketsSold(incoming.getTicketsSold());
            if (incoming.getIsRegistered() != null) existing.setIsRegistered(incoming.getIsRegistered());
            if (incoming.getCreatedAt() != null) existing.setCreatedAt(incoming.getCreatedAt());
            existing.setUpdatedAt(Instant.now());
            Event saved = eventRepository.save(existing);

            if (meaningfulChanged) {
                List<String> userIds = jsonServerClient.getUserIdsByEventId(saved.getId());
                for (String uid : userIds) {
                    notificationService.eventUpdated(uid, String.valueOf(saved.getId()), saved.getEventName());
                }
            }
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
        return eventRepository.findByOrganizerId(organizerId); // include CANCELLED for organizer view
    }

    public List<Event> getByIds(Iterable<Long> ids) {
        return eventRepository.findAllById(ids);
    }

    public void delete(Long id) {
        eventRepository.deleteById(id);
    }

    public Event cancel(Long id) {
        return eventRepository.findById(id).map(existing -> {
            existing.setStatus("CANCELLED");
            existing.setCancelledAt(Instant.now());
            Event saved = eventRepository.save(existing);
            // Notify all ticket holders
            List<String> userIds = jsonServerClient.getUserIdsByEventId(saved.getId());
            for (String uid : userIds) {
                notificationService.eventCancelled(uid, String.valueOf(saved.getId()), saved.getEventName());
            }
            return saved;
        }).orElseThrow(() -> new RuntimeException("Event not found"));
    }
}
