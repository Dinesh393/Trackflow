package com.trackflow.controller;

import org.springframework.web.bind.annotation.RequestParam;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.trackflow.dto.ActivityRequest;
import com.trackflow.dto.ActivityResponse;
import com.trackflow.service.ActivityService;
import jakarta.validation.Valid;
@RestController
@RequestMapping("/api/activities")
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
    }

    // Create Daily Log
    @PostMapping
    public ResponseEntity<ActivityResponse> createActivity(
            @Valid @RequestBody ActivityRequest request) {
        ActivityResponse response =
                activityService.createActivity(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Get all Daily Logs
    @GetMapping
    public ResponseEntity<List<ActivityResponse>> getAllActivities(
            @RequestParam(required = false) Integer workspaceId) {

        List<ActivityResponse> activities = workspaceId == null
                ? activityService.getAllActivities()
                : activityService.getWorkspaceActivities(workspaceId);

        return ResponseEntity.ok(activities);
    }

    // Get Daily Log by ID
    @GetMapping("/{activityId}")
    public ResponseEntity<ActivityResponse> getActivityById(
            @PathVariable Integer activityId) {

        ActivityResponse response =
                activityService.getActivityById(activityId);

        return ResponseEntity.ok(response);
    }

    // Update Daily Log
    @PutMapping("/{activityId}")
    public ResponseEntity<ActivityResponse> updateActivity(
            @PathVariable Integer activityId,
            @Valid @RequestBody ActivityRequest request) {

        ActivityResponse response =
                activityService.updateActivity(activityId, request);

        return ResponseEntity.ok(response);
    }

    // Delete Daily Log
    @DeleteMapping("/{activityId}")
    public ResponseEntity<Void> deleteActivity(
            @PathVariable Integer activityId) {

        activityService.deleteActivity(activityId);

        return ResponseEntity.noContent().build();
    }
}