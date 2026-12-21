package com.trackflow.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.trackflow.entity.Activity;

@Repository
public interface ActivityRepository extends JpaRepository<Activity, Integer> {

    List<Activity> findByUser_UserIdOrderByActivityDateDesc(int userId);

    Optional<Activity> findByActivityIdAndUser_UserId(
            int activityId,
            int userId);
}