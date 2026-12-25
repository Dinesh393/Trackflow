
package com.trackflow.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import com.trackflow.dto.report.ReportActivityData;
import com.trackflow.dto.report.ReportSourceData;

@Service
public class DailyLogExcelService {

    private static final DateTimeFormatter DATE_FORMAT =
            DateTimeFormatter.ofPattern("dd-MMM-yyyy");

    public byte[] generateExcel(ReportSourceData reportData)
            throws IOException {

        try (Workbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Daily Logs");

            // GREEN CORPORATE TITLE STYLE
            CellStyle titleStyle = workbook.createCellStyle();

            Font titleFont = workbook.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 18);
            titleFont.setColor(IndexedColors.WHITE.getIndex());

            titleStyle.setFont(titleFont);
            titleStyle.setFillForegroundColor(
                    IndexedColors.DARK_GREEN.getIndex());
            titleStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            titleStyle.setAlignment(HorizontalAlignment.CENTER);
            titleStyle.setVerticalAlignment(VerticalAlignment.CENTER);

            // SUBTITLE STYLE
            CellStyle subtitleStyle = workbook.createCellStyle();

            Font subtitleFont = workbook.createFont();
            subtitleFont.setItalic(true);
            subtitleFont.setFontHeightInPoints((short) 11);
            subtitleFont.setColor(IndexedColors.GREY_80_PERCENT.getIndex());

            subtitleStyle.setFont(subtitleFont);
            subtitleStyle.setAlignment(HorizontalAlignment.CENTER);

            // TABLE HEADER STYLE
            CellStyle headerStyle = workbook.createCellStyle();

            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());

            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(
                    IndexedColors.DARK_TEAL.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);
            headerStyle.setVerticalAlignment(VerticalAlignment.CENTER);
            headerStyle.setWrapText(true);

            setBorders(headerStyle);

            // BODY STYLE
            CellStyle bodyStyle = workbook.createCellStyle();

            bodyStyle.setVerticalAlignment(VerticalAlignment.TOP);
            bodyStyle.setWrapText(true);
            setBorders(bodyStyle);

            // DATE STYLE
            CellStyle dateStyle = workbook.createCellStyle();

            dateStyle.cloneStyleFrom(bodyStyle);
            dateStyle.setDataFormat(
                    workbook.createDataFormat().getFormat("dd-mmm-yyyy"));

            // TITLE
            Row titleRow = sheet.createRow(0);
            titleRow.setHeightInPoints(32);

            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("DAILY WORK PROGRESS REPORT");
            titleCell.setCellStyle(titleStyle);

            sheet.addMergedRegion(
                    new CellRangeAddress(0, 0, 0, 3));

            // MONTH
            Row subtitleRow = sheet.createRow(1);

            Cell subtitleCell = subtitleRow.createCell(0);
            subtitleCell.setCellValue(
                    "Reporting Period: " + reportData.getMonth());
            subtitleCell.setCellStyle(subtitleStyle);

            sheet.addMergedRegion(
                    new CellRangeAddress(1, 1, 0, 3));

            // TABLE HEADERS
            String[] headers = {
                    "Date",
                    "Activity Title",
                    "Work Description",
                    "Notes / Outcomes"
            };

            Row headerRow = sheet.createRow(3);
            headerRow.setHeightInPoints(30);

            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            // DAILY LOG DATA
            List<ReportActivityData> activities =
                    reportData.getActivities();

            int rowIndex = 4;

            if (activities != null && !activities.isEmpty()) {

                for (ReportActivityData activity : activities) {

                    Row row = sheet.createRow(rowIndex++);

                    // DATE
                    Cell dateCell = row.createCell(0);

                    if (activity.getDate() != null) {
                        dateCell.setCellValue(
                                activity.getDate().format(DATE_FORMAT));
                    } else {
                        dateCell.setCellValue("");
                    }

                    dateCell.setCellStyle(bodyStyle);

                    // TITLE
                    Cell title = row.createCell(1);
                    title.setCellValue(
                            safeValue(activity.getTitle()));
                    title.setCellStyle(bodyStyle);

                    // DESCRIPTION
                    Cell description = row.createCell(2);
                    description.setCellValue(
                            safeValue(activity.getDescription()));
                    description.setCellStyle(bodyStyle);

                    // NOTES
                    Cell notes = row.createCell(3);
                    notes.setCellValue(
                            safeValue(activity.getNotes()));
                    notes.setCellStyle(bodyStyle);

                    row.setHeightInPoints(45);
                }

            } else {

                Row emptyRow = sheet.createRow(rowIndex);

                Cell emptyCell = emptyRow.createCell(0);
                emptyCell.setCellValue(
                        "No daily log entries found for this month.");

                emptyCell.setCellStyle(bodyStyle);

                sheet.addMergedRegion(
                        new CellRangeAddress(rowIndex, rowIndex, 0, 3));
            }

            // COLUMN WIDTHS
            sheet.setColumnWidth(0, 16 * 256);
            sheet.setColumnWidth(1, 28 * 256);
            sheet.setColumnWidth(2, 55 * 256);
            sheet.setColumnWidth(3, 40 * 256);

            // FREEZE TITLE AND HEADER
            sheet.createFreezePane(0, 4);

            // AUTO FILTER
            if (rowIndex > 4) {
                sheet.setAutoFilter(
                        new CellRangeAddress(
                                3, rowIndex - 1, 0, 3));
            }

            workbook.write(output);

            return output.toByteArray();
        }
    }

    private String safeValue(String value) {
        return value == null ? "" : value;
    }

    private void setBorders(CellStyle style) {

        style.setBorderTop(BorderStyle.THIN);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);

        style.setTopBorderColor(IndexedColors.GREY_40_PERCENT.getIndex());
        style.setBottomBorderColor(IndexedColors.GREY_40_PERCENT.getIndex());
        style.setLeftBorderColor(IndexedColors.GREY_40_PERCENT.getIndex());
        style.setRightBorderColor(IndexedColors.GREY_40_PERCENT.getIndex());
    }
}
