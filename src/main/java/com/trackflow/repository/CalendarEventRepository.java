package com.trackflow.repository;

import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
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

    // Used when a user deletes their account
    @Modifying
    @Query("delete from CalendarEvent e where e.user.userId = :userId")
    void deleteAllOfUser(@Param("userId") int userId);
}
