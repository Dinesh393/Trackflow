package com.trackflow.controller;

import com.trackflow.service.ReportExcelService;
import com.trackflow.service.MonthlyWorkspaceReportService;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.time.YearMonth;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.trackflow.dto.report.GeneratedReport;
import com.trackflow.dto.report.ReportPreviewRequest;
import com.trackflow.dto.report.ReportSourceData;
import com.trackflow.dto.report.ReportType;
import com.trackflow.service.ReportAIService;
import com.trackflow.service.ReportDataService;
import com.trackflow.service.ReportPDFService;
import com.trackflow.service.DailyLogExcelService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportDataService reportDataService;
    private final ReportAIService reportAIService;
    private final ReportPDFService reportPDFService;
    private final DailyLogExcelService dailyLogExcelService;

    private final MonthlyWorkspaceReportService monthlyReportService;

    private final ReportExcelService reportExcelService;

    public ReportController(
            ReportDataService reportDataService,
            ReportAIService reportAIService,
            ReportPDFService reportPDFService,
            DailyLogExcelService dailyLogExcelService,
            MonthlyWorkspaceReportService monthlyReportService,
            ReportExcelService reportExcelService) {
        this.reportExcelService = reportExcelService;
        this.monthlyReportService = monthlyReportService;

        this.reportDataService = reportDataService;
        this.reportAIService = reportAIService;
        this.reportPDFService = reportPDFService;
        this.dailyLogExcelService = dailyLogExcelService;
    }

    // ==========================================
    // AI PDF REPORT
    // ==========================================

    @PostMapping(
            value = "/preview",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_PDF_VALUE
    )
    public ResponseEntity<byte[]> previewReport(
            @Valid @RequestBody ReportPreviewRequest request) {

        GeneratedReport generatedReport;

        if (request.getReportType() == ReportType.MONTHLY_WORKSPACE_REPORT) {
            YearMonth month = parseMonth(request.getMonth());
            generatedReport = monthlyReportService.build(
                    month,
                    reportDataService.getMonthlyWorkspaceData(
                            month, request.getWorkspaceIds()),
                    request.getPrompt());
        } else {
            if (request.getPrompt() == null || request.getPrompt().isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Report instructions are required.");
            }
            generatedReport = reportAIService.generateReport(
                    request.getReportType(),
                    request.getPrompt(),
                    getReportSourceData(request));
        }



        byte[] pdf = reportPDFService.generatePDF(
                generatedReport, request.getStyle());

        String filename = "TrackFlow-"
                + request.getReportType()
                + "-Report.pdf";

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + filename + "\""
                )
                .contentType(MediaType.APPLICATION_PDF)
                .contentLength(pdf.length)
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(pdf);
    }

    // ==========================================
    // DAILY LOG EXCEL EXPORT
    // ==========================================

    @GetMapping(
            value = "/daily-logs/excel",
            produces = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )
    public ResponseEntity<byte[]> exportDailyLogsExcel(
            @RequestParam String month) throws IOException {

        YearMonth selectedMonth = parseMonth(month);

        // Retrieve only the authenticated user's Daily Logs.
        ReportSourceData sourceData =
                reportDataService.getDailyLogData(selectedMonth);

        // Generate Excel workbook.
        byte[] excel =
                dailyLogExcelService.generateExcel(sourceData);

        String filename =
                "TrackFlow-Daily-Logs-" + selectedMonth + ".xlsx";

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + filename + "\""
                )
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                ))
                .contentLength(excel.length)
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(excel);
    }

    // ==========================================
    // EXCEL EXPORT FOR EVERY REPORT TYPE
    // ==========================================

    @GetMapping("/excel")
    public ResponseEntity<byte[]> exportExcel(
            @RequestParam ReportType type,
            @RequestParam(required = false) String month,
            @RequestParam(required = false) Integer projectId,
            @RequestParam(required = false) Integer taskId,
            @RequestParam(required = false) java.util.List<Integer> workspaceIds) throws IOException {

        // The data service returns only the signed-in user's records.
        byte[] excel = switch (type) {
            case MONTHLY_WORKSPACE_REPORT -> reportExcelService.generateMonthly(
                    reportDataService.getMonthlyWorkspaceData(parseMonth(month), workspaceIds));
            case DAILY_LOG -> dailyLogExcelService.generateExcel(
                    reportDataService.getDailyLogData(parseMonth(month)));
            case WORKFLOW -> reportExcelService.generate(
                    reportDataService.getWorkflowData(parseMonth(month)));
            case PROJECT -> {
                if (projectId == null) throw new IllegalArgumentException("Project ID is required.");
                yield reportExcelService.generate(reportDataService.getProjectData(projectId));
            }
            case TASK -> {
                if (taskId == null) throw new IllegalArgumentException("Task ID is required.");
                yield reportExcelService.generate(reportDataService.getTaskData(taskId));
            }
        };

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"TrackFlow-" + type + ".xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(excel);
    }

    // ==========================================
    // REPORT SOURCE DATA
    // ==========================================

    private ReportSourceData getReportSourceData(
            ReportPreviewRequest request) {

        ReportType reportType = request.getReportType();

        if (reportType == null) {
            throw new IllegalArgumentException(
                    "Report type is required."
            );
        }

        return switch (reportType) {

            case DAILY_LOG -> {

                YearMonth month = parseMonth(request.getMonth());

                yield reportDataService.getDailyLogData(month);
            }

            case WORKFLOW -> {

                YearMonth month = parseMonth(request.getMonth());

                yield reportDataService.getWorkflowData(month);
            }

            case PROJECT -> {

                if (request.getProjectId() == null) {
                    throw new IllegalArgumentException(
                            "Project ID is required."
                    );
                }

                yield reportDataService.getProjectData(
                        request.getProjectId()
                );
            }

            case MONTHLY_WORKSPACE_REPORT -> throw new IllegalStateException(
                    "Monthly reports are built separately.");

            case TASK -> {

                if (request.getTaskId() == null) {
                    throw new IllegalArgumentException(
                            "Task ID is required."
                    );
                }

                yield reportDataService.getTaskData(
                        request.getTaskId()
                );
            }
        };
    }

    // ==========================================
    // ERRORS
    // ==========================================

    // Show the user why a report was rejected instead of a generic 500.
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<java.util.Map<String, String>> handleBadReportRequest(
            IllegalArgumentException exception) {

        return ResponseEntity.badRequest()
                .contentType(MediaType.APPLICATION_JSON)
                .body(java.util.Map.of("error", exception.getMessage()));
    }

    // ==========================================
    // MONTH VALIDATION
    // ==========================================

    private YearMonth parseMonth(String month) {

        if (month == null || month.isBlank()) {
            throw new IllegalArgumentException(
                    "Report month is required."
            );
        }

        try {
            return YearMonth.parse(month);
        } catch (java.time.format.DateTimeParseException exception) {
            throw new IllegalArgumentException(
                    "Invalid month format. Expected YYYY-MM.",
                    exception
            );
        }
    }
}