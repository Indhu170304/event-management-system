package com.server.wehopp.service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.server.wehopp.entity.Event;
import com.server.wehopp.repository.EventRepository;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;

    public Event create(Event e) {
        if (e.getCreatedAt() == null) {
            e.setCreatedAt(Instant.now());
        }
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
            return eventRepository.save(existing);
        }).orElseThrow(() -> new RuntimeException("Event not found"));
    }

    public Event partialUpdate(Long id, Event incoming) {
        return eventRepository.findById(id).map(existing -> {
            // Only update non-null values from incoming
            if (incoming.getEventName() != null) existing.setEventName(incoming.getEventName());
            if (incoming.getStartDate() != null) existing.setStartDate(incoming.getStartDate());
            if (incoming.getStartTime() != null) existing.setStartTime(incoming.getStartTime());
            if (incoming.getEndDate() != null) existing.setEndDate(incoming.getEndDate());
            if (incoming.getEndTime() != null) existing.setEndTime(incoming.getEndTime());
            if (incoming.getDescription() != null) existing.setDescription(incoming.getDescription());
            if (incoming.getLocation() != null) existing.setLocation(incoming.getLocation());
            if (incoming.getCategory() != null) existing.setCategory(incoming.getCategory());
            if (incoming.getLocationType() != null) existing.setLocationType(incoming.getLocationType());
            if (incoming.getTicketPrice() != null) existing.setTicketPrice(incoming.getTicketPrice());
            if (incoming.getCapacityValue() != null) existing.setCapacityValue(incoming.getCapacityValue());
            if (incoming.getOrganizerId() != null) existing.setOrganizerId(incoming.getOrganizerId());
            if (incoming.getOrganizer() != null) existing.setOrganizer(incoming.getOrganizer());
            if (incoming.getImageData() != null) existing.setImageData(incoming.getImageData());
            if (incoming.getTicketsSold() != null) existing.setTicketsSold(incoming.getTicketsSold());
            if (incoming.getIsRegistered() != null) existing.setIsRegistered(incoming.getIsRegistered());
            if (incoming.getCreatedAt() != null) existing.setCreatedAt(incoming.getCreatedAt());
            return eventRepository.save(existing);
        }).orElseThrow(() -> new RuntimeException("Event not found"));
    }

    public Optional<Event> getById(Long id) {
        return eventRepository.findById(id);
    }

    public List<Event> getAll() {
        return eventRepository.findAll();
    }

    public List<Event> getByOrganizer(String organizerId) {
        return eventRepository.findByOrganizerId(organizerId);
    }

    public List<Event> getByIds(Iterable<Long> ids) {
        return eventRepository.findAllById(ids);
    }

    public void delete(Long id) {
        eventRepository.deleteById(id);
    }
}
