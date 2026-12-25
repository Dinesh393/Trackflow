package com.trackflow.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.trackflow.dto.CalendarEventRequest;
import com.trackflow.dto.CalendarEventResponse;
import com.trackflow.service.CalendarEventService;

@RestController
@RequestMapping("/api/calendar/events")
public class CalendarEventController {

    private final CalendarEventService calendarEventService;

    public CalendarEventController(
            CalendarEventService calendarEventService) {

        this.calendarEventService = calendarEventService;
    }

    // GET EVENTS BY DATE RANGE
    @GetMapping
    public ResponseEntity<List<CalendarEventResponse>> getEvents(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime start,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime end) {

        return ResponseEntity.ok(
                calendarEventService.getEvents(start, end));
    }

    // CREATE EVENT
    @PostMapping
    public ResponseEntity<CalendarEventResponse> createEvent(
            @RequestBody CalendarEventRequest request) {

        CalendarEventResponse response =
                calendarEventService.createEvent(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // UPDATE EVENT
    @PutMapping("/{eventId}")
    public ResponseEntity<CalendarEventResponse> updateEvent(
            @PathVariable Integer eventId,
            @RequestBody CalendarEventRequest request) {

        return ResponseEntity.ok(
                calendarEventService.updateEvent(eventId, request));
    }

    // DELETE EVENT
    @DeleteMapping("/{eventId}")
    public ResponseEntity<Void> deleteEvent(
            @PathVariable Integer eventId) {

        calendarEventService.deleteEvent(eventId);

        return ResponseEntity.noContent().build();
    }
}