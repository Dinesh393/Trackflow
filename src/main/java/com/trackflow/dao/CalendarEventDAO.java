package com.trackflow.dao;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.trackflow.entity.CalendarEvent;
import com.trackflow.repository.CalendarEventRepository;

@Repository
public class CalendarEventDAO {

    private final CalendarEventRepository calendarEventRepository;

    public CalendarEventDAO(
            CalendarEventRepository calendarEventRepository) {

        this.calendarEventRepository = calendarEventRepository;
    }

    public CalendarEvent saveEvent(CalendarEvent event) {
        return calendarEventRepository.save(event);
    }

    public List<CalendarEvent> getEventsByUserAndDateRange(
            int userId,
            LocalDateTime start,
            LocalDateTime end) {

        return calendarEventRepository
                .findByUser_UserIdAndStartDateTimeLessThanEqualAndEndDateTimeGreaterThanEqual(
                        userId, end, start);
    }

    public Optional<CalendarEvent> getEventByIdAndUserId(
            int eventId,
            int userId) {

        return calendarEventRepository
                .findByEventIdAndUser_UserId(eventId, userId);
    }

    public void deleteEvent(CalendarEvent event) {
        calendarEventRepository.delete(event);
    }
}