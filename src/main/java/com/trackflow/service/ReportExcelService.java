package com.trackflow.service;

import com.trackflow.dto.report.*;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.ss.util.WorkbookUtil;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
public class ReportExcelService {

    // Project, task and workflow reports: one sheet for each kind of data present.
    public byte[] generate(ReportSourceData data) throws IOException {
        try (Workbook book = new XSSFWorkbook()) {
            if (data.getProjects() != null && !data.getProjects().isEmpty()) {
                sheet(book, "Projects",
                        new String[]{"Project", "Description", "Status", "Start date", "Due date"},
                        data.getProjects().stream().map(p -> new Object[]{p.getProjectName(),
                                p.getDescription(), p.getCurrentStatus(), p.getStartDate(), p.getDueDate()}).toList());
            }
            if (data.getTasks() != null && !data.getTasks().isEmpty()) {
                sheet(book, "Tasks",
                        new String[]{"Task", "Description", "Project", "Status", "Priority", "Start date", "Due date"},
                        data.getTasks().stream().map(t -> new Object[]{t.getTaskTitle(), t.getDescription(),
                                t.getProjectName(), t.getCurrentStatus(), t.getPriority(),
                                t.getStartDate(), t.getDueDate()}).toList());
            }
            if (data.getActivities() != null && !data.getActivities().isEmpty()) {
                logs(book, "Daily logs", data.getActivities());
            }
            return write(book);
        }
    }

    // Monthly workspace report: one sheet per workspace.
    public byte[] generateMonthly(List<ReportDataService.WorkspaceLogs> workspaces) throws IOException {
        try (Workbook book = new XSSFWorkbook()) {
            for (var workspace : workspaces) {
                String name = WorkbookUtil.createSafeSheetName(workspace.workspaceName());
                for (int i = 2; book.getSheet(name) != null; i++) {
                    name = WorkbookUtil.createSafeSheetName(i + " " + workspace.workspaceName());
                }
                logs(book, name, workspace.logs());
            }
            return write(book);
        }
    }

    private void logs(Workbook book, String name, List<ReportActivityData> logs) {
        sheet(book, name, new String[]{"Date", "Title", "Description", "Notes"},
                logs.stream().map(a -> new Object[]{a.getDate(), a.getTitle(),
                        a.getDescription(), a.getNotes()}).toList());
    }

    private void sheet(Workbook book, String name, String[] headers, List<Object[]> rows) {
        Sheet sheet = book.createSheet(name);

        Font bold = book.createFont();
        bold.setBold(true);
        bold.setColor(IndexedColors.WHITE.getIndex());
        CellStyle head = book.createCellStyle();
        head.setFont(bold);
        head.setFillForegroundColor(IndexedColors.DARK_GREEN.getIndex());
        head.setFillPattern(FillPatternType.SOLID_FOREGROUND);

        CellStyle body = book.createCellStyle();
        body.setWrapText(true);
        body.setVerticalAlignment(VerticalAlignment.TOP);

        Row top = sheet.createRow(0);
        for (int c = 0; c < headers.length; c++) {
            Cell cell = top.createCell(c);
            cell.setCellValue(headers[c]);
            cell.setCellStyle(head);
            boolean wide = headers[c].equals("Description") || headers[c].equals("Notes");
            sheet.setColumnWidth(c, (wide ? 50 : 22) * 256);
        }
        for (int r = 0; r < rows.size(); r++) {
            Row row = sheet.createRow(r + 1);
            for (int c = 0; c < headers.length; c++) {
                Object value = rows.get(r)[c];
                Cell cell = row.createCell(c);
                String text = value == null ? "" : value.toString();
                cell.setCellValue(text.length() > 32767 ? text.substring(0, 32767) : text);
                cell.setCellStyle(body);
            }
        }
        sheet.createFreezePane(0, 1);
        sheet.setAutoFilter(new CellRangeAddress(0, rows.size(), 0, headers.length - 1));
    }

    private byte[] write(Workbook book) throws IOException {
        if (book.getNumberOfSheets() == 0) {
            throw new IllegalArgumentException("There is no data to export for this selection.");
        }
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        book.write(out);
        return out.toByteArray();
    }
}