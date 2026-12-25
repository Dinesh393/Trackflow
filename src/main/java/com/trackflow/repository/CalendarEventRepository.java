package com.trackflow.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.trackflow.entity.CalendarEvent;

public interface CalendarEventRepository
        extends JpaRepository<CalendarEvent, Integer> {

    List<CalendarEvent> findByUser_UserIdAndStartDateTimeLessThanEqualAndEndDateTimeGreaterThanEqual(
            int userId,
            LocalDateTime endDateTime,
            LocalDateTime startDateTime);

    Optional<CalendarEvent> findByEventIdAndUser_UserId(
            int eventId,
            int userId);
}