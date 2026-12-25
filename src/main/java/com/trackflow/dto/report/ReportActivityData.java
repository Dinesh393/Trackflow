package com.trackflow.dto.report;

import java.time.LocalDate;

public class ReportActivityData {

    private String title;
    private String description;
    private LocalDate date;
    private String notes;

    public ReportActivityData() {
    }

    public ReportActivityData(
            String title,
            String description,
            LocalDate date,
            String notes) {

        this.title = title;
        this.description = description;
        this.date = date;
        this.notes = notes;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public LocalDate getDate() {
        return date;
    }

    public String getNotes() {
        return notes;
    }
}