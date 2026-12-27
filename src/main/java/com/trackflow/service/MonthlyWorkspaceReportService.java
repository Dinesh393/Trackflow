package com.trackflow.service;

import com.trackflow.dto.report.GeneratedReport;
import com.trackflow.dto.report.ReportActivityData;
import com.trackflow.dto.report.ReportBlock;
import com.trackflow.dto.report.ReportStyle;
import com.trackflow.service.ReportDataService.WorkspaceLogs;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

/**
 * Lays out the combined monthly report. The tables are copied from the saved
 * daily logs; only the summary text comes from the AI.
 */
@Service
public class MonthlyWorkspaceReportService {

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter MONTH =
            DateTimeFormatter.ofPattern("MMMM yyyy", Locale.ENGLISH);

    private final ReportAIService reportAIService;

    public MonthlyWorkspaceReportService(ReportAIService reportAIService) {
        this.reportAIService = reportAIService;
    }

    public GeneratedReport build(YearMonth month, List<WorkspaceLogs> workspaces,
            String instructions) {
        List<ReportBlock> blocks = new ArrayList<>();
        ReportAIService.Narrative narrative =
                reportAIService.writeNarrative(workspaces, instructions);

        String names = String.join(", ",
                workspaces.stream().map(WorkspaceLogs::workspaceName).toList());
        blocks.add(paragraph("Workspaces: " + names));

        blocks.add(heading("Monthly Summary"));
        if (narrative != null && narrative.summary() != null) {
            blocks.add(paragraph(narrative.summary()));
        }
        blocks.add(bullets(workspaces.stream()
                .map(item -> item.workspaceName() + ": " + item.logs().size()
                        + " log(s) on " + item.logs().stream()
                                .map(ReportActivityData::getDate).distinct().count()
                        + " day(s)")
                .toList()));

        for (WorkspaceLogs workspace : workspaces) {
            blocks.add(heading(workspace.workspaceName()));
            blocks.add(workspace.logs().isEmpty()
                    ? paragraph("No daily logs were recorded for this month.")
                    : table(workspace));
        }

        if (narrative != null) {
            if (narrative.observations() != null && !narrative.observations().isEmpty()) {
                blocks.add(heading("Observations"));
                blocks.add(bullets(narrative.observations()));
            }
            if (narrative.conclusion() != null) {
                blocks.add(heading("Conclusion"));
                blocks.add(paragraph(narrative.conclusion()));
            }
        }

        ReportStyle style = new ReportStyle();
        style.setTableHeaderColor("#0b2e6f");
        style.setTableHeaderTextColor("#ffffff");
        style.setRowColor("#fdecec");
        style.setAlternateRowColor("#eaf2fd");
        style.setTitleColor("#0b2e6f");
        style.setHeadingColor("#0b2e6f");
        style.setTitleAlignment("CENTER");
        style.setOrientation("PORTRAIT");
        style.setShowBorders(true);
        style.setShowPageNumbers(true);

        GeneratedReport report = new GeneratedReport();
        report.setTitle("DAILY OPERATIONS REPORT \u2013 "
                + month.format(MONTH).toUpperCase(Locale.ENGLISH));
        report.setSubtitle("Reporting period: " + month.atDay(1).format(DATE)
                + " to " + month.atEndOfMonth().format(DATE));
        report.setStyle(style);
        report.setBlocks(blocks);
        return report;
    }

    // One row per date, with that day's lines numbered in order
    private ReportBlock table(WorkspaceLogs workspace) {
        Map<LocalDate, List<ReportActivityData>> days = new TreeMap<>();
        workspace.logs().forEach(log ->
                days.computeIfAbsent(log.getDate(), date -> new ArrayList<>()).add(log));

        List<List<String>> rows = new ArrayList<>();
        days.forEach((date, logs) -> {
            List<String> points = new ArrayList<>();
            List<String> notes = new ArrayList<>();
            for (ReportActivityData log : logs) {
                List<String> lines = lines(log.getDescription());
                points.addAll(lines.isEmpty() ? lines(log.getTitle()) : lines);
                notes.addAll(lines(log.getNotes()));
            }
            StringBuilder text = new StringBuilder();
            for (int i = 0; i < points.size(); i++) {
                text.append(i + 1).append(". ").append(points.get(i)).append('\n');
            }
            if (!notes.isEmpty()) {
                text.append("Note: ").append(String.join("; ", notes));
            }
            rows.add(List.of(String.valueOf(rows.size() + 1), date.format(DATE),
                    workspace.workspaceName(), text.toString().strip()));
        });

        ReportBlock block = new ReportBlock();
        block.setType("TABLE");
        block.setColumns(List.of("Sl.no", "Date", "Work Space", "Description of Work Progress"));
        block.setColumnWidths(List.of(7, 13, 20, 60));
        block.setRows(rows);
        block.setKeepRows(true);
        return block;
    }

    // Splits into lines and removes any bullet or number the user typed
    private List<String> lines(String text) {
        if (text == null) {
            return List.of();
        }
        return text.lines()
                .map(line -> line.strip()
                        .replaceFirst("^([-*\u2022]|\\d{1,2}[.)])\\s+", ""))
                .filter(line -> !line.isBlank())
                .toList();
    }

    private ReportBlock heading(String text) {
        ReportBlock block = new ReportBlock();
        block.setType("HEADING");
        block.setHeading(text);
        return block;
    }

    private ReportBlock paragraph(String text) {
        ReportBlock block = new ReportBlock();
        block.setType("PARAGRAPH");
        block.setText(text);
        return block;
    }

    private ReportBlock bullets(List<String> items) {
        ReportBlock block = new ReportBlock();
        block.setType("BULLET_LIST");
        block.setItems(items);
        return block;
    }
}
