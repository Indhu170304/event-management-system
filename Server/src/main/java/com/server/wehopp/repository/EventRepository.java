package com.server.wehopp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.server.wehopp.entity.Event;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByOrganizerId(String organizerId);
    List<Event> findByStartDateBetween(String fromDate, String toDate);
}
