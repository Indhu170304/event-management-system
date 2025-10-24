package com.server.wehopp.controller;

// import java.net.URI;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
// import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.server.wehopp.entity.Event;
import com.server.wehopp.service.EventService;

@RestController
@RequestMapping("/events")
@CrossOrigin(origins = "http://localhost:5173")
public class EventController {

    @Autowired
    private EventService eventService;

    @PostMapping
    public ResponseEntity<Event> create(@RequestBody Event e) {
        // Event saved = eventService.create(e);
        // URI location = ServletUriComponentsBuilder
        //         .fromCurrentRequest()
        //         .path("/{id}")
        //         .buildAndExpand(saved.getId())
        //         .toUri();
        // return ResponseEntity.created(location).body(saved);
        return ResponseEntity.ok(eventService.create(e));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Event> update(@PathVariable Long id, @RequestBody Event e) {
        return ResponseEntity.ok(eventService.update(id, e));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Event> patch(@PathVariable Long id, @RequestBody Event e) {
        return ResponseEntity.ok(eventService.partialUpdate(id, e));
    }

    @GetMapping
    public ResponseEntity<List<Event>> all(
        @RequestParam(required = false) String organizerId,
        @RequestParam(required = false, name = "id") List<String> ids
    ) {
        if (ids != null && !ids.isEmpty()) {
            List<Long> numericIds = ids.stream().map(s -> {
                try { return Long.parseLong(s); } catch (Exception ex) { return null; }
            }).filter(Objects::nonNull).collect(Collectors.toList());
            if (numericIds.isEmpty()) {
                return ResponseEntity.ok(List.of());
            }
            return ResponseEntity.ok(eventService.getByIds(numericIds));
        }
        if (organizerId != null) {
            return ResponseEntity.ok(eventService.getByOrganizer(organizerId));
        }
        return ResponseEntity.ok(eventService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Event> byId(@PathVariable Long id) {
        return eventService.getById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        eventService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<Event> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.cancel(id));
    }
}
