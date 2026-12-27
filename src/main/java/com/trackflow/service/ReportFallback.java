package com.trackflow.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Stream;

import com.trackflow.dto.report.GeneratedReport;
import com.trackflow.dto.report.ReportActivityData;
import com.trackflow.dto.report.ReportBlock;
import com.trackflow.dto.report.ReportProjectData;
import com.trackflow.dto.report.ReportSourceData;
import com.trackflow.dto.report.ReportTaskData;
import com.trackflow.dto.report.ReportType;

/** A plain report built from saved records, used when the AI is unavailable. */
final class ReportFallback {

    private ReportFallback() {
    }

    static GeneratedReport build(ReportType type, ReportSourceData data) {

        List<ReportBlock> blocks = new ArrayList<>();

        if (data.getProjects() != null) {
            for (ReportProjectData project : data.getProjects()) {
                blocks.add(heading("Project: " + text(project.getProjectName())));
                blocks.add(table(List.of("Field", "Details"), List.of(30, 70), List.of(
                        List.of("Description", text(project.getDescription())),
                        List.of("Status", text(project.getCurrentStatus())),
                        List.of("Start date", text(project.getStartDate())),
                        List.of("Due date", text(project.getDueDate())))));
            }
        }

        if (data.getTasks() != null && !data.getTasks().isEmpty()) {
            blocks.add(heading("Tasks"));
            List<List<String>> rows = new ArrayList<>();
            for (ReportTaskData task : data.getTasks()) {
                rows.add(List.of(text(task.getTaskTitle()), text(task.getDescription()),
                        text(task.getCurrentStatus()), text(task.getPriority()),
                        text(task.getStartDate()), text(task.getDueDate())));
            }
            blocks.add(table(
                    List.of("Task", "Description", "Status", "Priority", "Start", "Due"),
                    List.of(20, 30, 14, 12, 12, 12), rows));
        }

        if (data.getActivities() != null && !data.getActivities().isEmpty()) {
            long days = data.getActivities().stream()
                    .map(ReportActivityData::getDate).distinct().count();
            blocks.add(paragraph(data.getActivities().size() + " log(s) on "
                    + days + " day(s)."));
            List<List<String>> rows = new ArrayList<>();
            for (ReportActivityData activity : data.getActivities()) {
                String details = String.join("\n", Stream
                        .of(activity.getDescription(), activity.getNotes())
                        .filter(Objects::nonNull)
                        .filter(value -> !value.isBlank())
                        .toList());
                rows.add(List.of(text(activity.getDate()),
                        text(activity.getTitle()), text(details)));
            }
            blocks.add(table(List.of("Date", "Title", "Details"),
                    List.of(16, 24, 60), rows));
        }

        GeneratedReport report = new GeneratedReport();
        report.setTitle(switch (type) {
            case DAILY_LOG -> "Daily Logs Report";
            case WORKFLOW -> "Workflow Report";
            case PROJECT -> "Project Report";
            case TASK -> "Task Report";
            case MONTHLY_WORKSPACE_REPORT -> "Monthly Report";
        });
        report.setSubtitle((data.getMonth() == null ? "" : data.getMonth() + " - ")
                + "AI writing was unavailable, so this report lists your saved records.");
        report.setBlocks(blocks);
        return report;
    }

    private static String text(Object value) {
        return value == null || value.toString().isBlank() ? "-" : value.toString();
    }

    private static ReportBlock heading(String value) {
        ReportBlock block = new ReportBlock();
        block.setType("HEADING");
        block.setHeading(value);
        return block;
    }

    private static ReportBlock paragraph(String value) {
        ReportBlock block = new ReportBlock();
        block.setType("PARAGRAPH");
        block.setText(value);
        return block;
    }

    private static ReportBlock table(List<String> columns, List<Integer> widths,
            List<List<String>> rows) {
        ReportBlock block = new ReportBlock();
        block.setType("TABLE");
        block.setColumns(columns);
        block.setColumnWidths(widths);
        block.setRows(rows);
        return block;
    }
}
