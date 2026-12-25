package com.trackflow.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.trackflow.dao.CalendarEventDAO;
import com.trackflow.dto.CalendarEventRequest;
import com.trackflow.dto.CalendarEventResponse;
import com.trackflow.entity.CalendarEvent;
import com.trackflow.entity.User;

@Service
@Transactional
public class CalendarEventService {

    private final CalendarEventDAO calendarEventDAO;

    public CalendarEventService(CalendarEventDAO calendarEventDAO) {
        this.calendarEventDAO = calendarEventDAO;
    }

    // ==========================================
    // AUTHENTICATION
    // ==========================================

    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof User)) {

            throw new IllegalStateException("User is not authenticated");
        }

        return (User) authentication.getPrincipal();
    }

    // ==========================================
    // ENTITY TO RESPONSE
    // ==========================================

    private CalendarEventResponse convertToResponse(CalendarEvent event) {

        CalendarEventResponse response = new CalendarEventResponse();

        response.setEventId(event.getEventId());
        response.setEventTitle(event.getEventTitle());
        response.setDescription(event.getDescription());
        response.setStartDateTime(event.getStartDateTime());
        response.setEndDateTime(event.getEndDateTime());
        response.setAllDay(event.isAllDay());
        response.setEventType(event.getEventType());
        response.setColor(event.getColor());
        response.setCreatedAt(event.getCreatedAt());
        response.setUpdatedAt(event.getUpdatedAt());

        return response;
    }

    // ==========================================
    // VALIDATION
    // ==========================================

    private void validateEventRequest(CalendarEventRequest request) {

        if (request.getEventTitle() == null
                || request.getEventTitle().trim().isEmpty()) {

            throw new IllegalArgumentException("Event title is required");
        }

        if (request.getEventTitle().trim().length() > 150) {
            throw new IllegalArgumentException(
                    "Event title cannot exceed 150 characters");
        }

        if (request.getDescription() != null
                && request.getDescription().length() > 1000) {

            throw new IllegalArgumentException(
                    "Description cannot exceed 1000 characters");
        }

        if (request.getStartDateTime() == null
                || request.getEndDateTime() == null) {

            throw new IllegalArgumentException(
                    "Event start and end date are required");
        }

        if (!request.getEndDateTime().isAfter(request.getStartDateTime())) {

            throw new IllegalArgumentException(
                    "Event end time must be after start time");
        }

        if (request.getEventType() != null
                && !List.of("PERSONAL", "MEETING", "INTERVIEW",
                        "REMINDER", "OTHER")
                        .contains(request.getEventType().toUpperCase())) {

            throw new IllegalArgumentException("Invalid event type");
        }

        if (request.getColor() != null
                && !request.getColor().matches("^#[0-9a-fA-F]{6}$")) {

            throw new IllegalArgumentException(
                    "Color must be a valid hexadecimal color");
        }
    }

    // ==========================================
    // GET EVENTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<CalendarEventResponse> getEvents(
            LocalDateTime start,
            LocalDateTime end) {

        User user = getAuthenticatedUser();

        if (start == null || end == null || !end.isAfter(start)) {
            throw new IllegalArgumentException(
                    "A valid calendar date range is required");
        }

        return calendarEventDAO
                .getEventsByUserAndDateRange(
                        user.getUserId(), start, end)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ==========================================
    // CREATE EVENT
    // ==========================================

    public CalendarEventResponse createEvent(
            CalendarEventRequest request) {

        validateEventRequest(request);

        User user = getAuthenticatedUser();

        CalendarEvent event = new CalendarEvent();

        event.setEventTitle(request.getEventTitle().trim());
        event.setDescription(request.getDescription());
        event.setStartDateTime(request.getStartDateTime());
        event.setEndDateTime(request.getEndDateTime());
        event.setAllDay(request.isAllDay());

        event.setEventType(request.getEventType() == null
                ? "PERSONAL"
                : request.getEventType().toUpperCase());

        event.setColor(request.getColor());
        event.setUser(user);

        CalendarEvent savedEvent =
                calendarEventDAO.saveEvent(event);

        return convertToResponse(savedEvent);
    }

    // ==========================================
    // UPDATE EVENT
    // ==========================================

    public CalendarEventResponse updateEvent(
            Integer eventId,
            CalendarEventRequest request) {

        validateEventRequest(request);

        User user = getAuthenticatedUser();

        CalendarEvent event = calendarEventDAO
                .getEventByIdAndUserId(eventId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Event not found"));

        event.setEventTitle(request.getEventTitle().trim());
        event.setDescription(request.getDescription());
        event.setStartDateTime(request.getStartDateTime());
        event.setEndDateTime(request.getEndDateTime());
        event.setAllDay(request.isAllDay());

        event.setEventType(request.getEventType() == null
                ? "PERSONAL"
                : request.getEventType().toUpperCase());

        event.setColor(request.getColor());

        CalendarEvent updatedEvent =
                calendarEventDAO.saveEvent(event);

        return convertToResponse(updatedEvent);
    }

    // ==========================================
    // DELETE EVENT
    // ==========================================

    public void deleteEvent(Integer eventId) {

        User user = getAuthenticatedUser();

        CalendarEvent event = calendarEventDAO
                .getEventByIdAndUserId(eventId, user.getUserId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Event not found"));

        calendarEventDAO.deleteEvent(event);
    }
}