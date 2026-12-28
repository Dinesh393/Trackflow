package com.trackflow.repository;

import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.trackflow.entity.Activity;
import java.time.LocalDate;
@Repository
public interface ActivityRepository extends JpaRepository<Activity, Integer> {

    List<Activity> findByUser_UserIdOrderByActivityDateDesc(int userId);

    Optional<Activity> findByActivityIdAndUser_UserId(
            int activityId,
            int userId);
    
    List<Activity> findByUser_UserIdAndActivityDateBetweenOrderByActivityDateAsc(
            int userId,
            LocalDate startDate,
            LocalDate endDate
    );
    
    

    List<Activity> findByUser_UserIdAndWorkspace_WorkspaceIdOrderByActivityDateDesc(
            int userId,
            int workspaceId);

    List<Activity> findByUser_UserIdAndWorkspace_WorkspaceIdAndActivityDateBetweenOrderByActivityDateAscActivityIdAsc(
            int userId,
            int workspaceId,
            LocalDate startDate,
            LocalDate endDate);

    // Used when a user deletes their account
    @Modifying
    @Query("delete from Activity e where e.user.userId = :userId")
    void deleteAllOfUser(@Param("userId") int userId);
}
