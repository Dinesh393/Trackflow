
package com.trackflow.service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

import org.openpdf.text.Chunk;
import org.openpdf.text.Document;
import org.openpdf.text.DocumentException;
import org.openpdf.text.Element;
import org.openpdf.text.Font;
import org.openpdf.text.FontFactory;
import org.openpdf.text.PageSize;
import org.openpdf.text.Paragraph;
import org.openpdf.text.Phrase;
import org.openpdf.text.Rectangle;
import org.openpdf.text.pdf.PdfPCell;
import org.openpdf.text.pdf.PdfPTable;
import org.openpdf.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import com.trackflow.dto.report.GeneratedReport;
import com.trackflow.dto.report.ReportBlock;

@Service
public class ReportPDFService {

    private static final Color NAVY =
            new Color(25, 59, 96);

    private static final Color HEADER_BLUE =
            new Color(36, 77, 117);

    private static final Color LIGHT_BLUE =
            new Color(231, 240, 248);

    private static final Color BORDER_BLUE =
            new Color(181, 201, 222);

    private static final Color FOREST_GREEN =
            new Color(31, 78, 60);

    private static final Color MUTED_GREEN =
            new Color(105, 125, 110);

    private static final Color BODY_COLOR =
            new Color(55, 65, 75);

    public byte[] generatePDF(GeneratedReport report) {

        if (report == null) {
            throw new IllegalArgumentException(
                    "Report cannot be null."
            );
        }

        try (ByteArrayOutputStream output =
                     new ByteArrayOutputStream()) {

            boolean hasTable = report.getBlocks() != null
                    && report.getBlocks().stream()
                    .anyMatch(block ->
                            block != null
                            && "TABLE".equalsIgnoreCase(
                                    block.getType()
                            )
                    );

            Rectangle pageSize = hasTable
                    ? PageSize.A4.rotate()
                    : PageSize.A4;

            Document document = new Document(
                    pageSize,
                    42,
                    42,
                    45,
                    45
            );

            PdfWriter.getInstance(document, output);

            document.open();

            addTitle(document, report);

            if (report.getBlocks() != null) {

                for (ReportBlock block : report.getBlocks()) {

                    if (block == null || block.getType() == null) {
                        continue;
                    }

                    renderBlock(document, block);
                }
            }

            document.close();

            return output.toByteArray();

        } catch (DocumentException | IOException exception) {

            throw new IllegalStateException(
                    "Unable to generate PDF report.",
                    exception
            );
        }
    }

    private void addTitle(
            Document document,
            GeneratedReport report)
            throws DocumentException {

        Font titleFont = FontFactory.getFont(
                FontFactory.HELVETICA,
                20,
                Font.BOLD,
                NAVY
        );

        Font subtitleFont = FontFactory.getFont(
                FontFactory.HELVETICA,
                10,
                Font.NORMAL,
                MUTED_GREEN
        );

        Paragraph title = new Paragraph(
                report.getTitle(),
                titleFont
        );

        title.setAlignment(Element.ALIGN_CENTER);
        title.setSpacingAfter(8);

        document.add(title);

        if (hasText(report.getSubtitle())) {

            Paragraph subtitle = new Paragraph(
                    report.getSubtitle(),
                    subtitleFont
            );

            subtitle.setAlignment(Element.ALIGN_CENTER);
            subtitle.setSpacingAfter(18);

            document.add(subtitle);
        }
    }

    private void renderBlock(
            Document document,
            ReportBlock block)
            throws DocumentException {

        String type = block.getType().toUpperCase();

        switch (type) {

            case "HEADING" ->
                    addHeading(document, block.getHeading());

            case "PARAGRAPH" ->
                    addParagraph(document, block.getText());

            case "BULLET_LIST" ->
                    addList(document, block.getItems(), false);

            case "NUMBERED_LIST" ->
                    addList(document, block.getItems(), true);

            case "TABLE" ->
                    addTable(
                            document,
                            block.getHeading(),
                            block.getColumns(),
                            block.getRows()
                    );

            case "SPACER" ->
                    document.add(new Paragraph(" "));

            default -> throw new IllegalArgumentException(
                    "Unsupported report block: " + type
            );
        }
    }

    private void addHeading(
            Document document,
            String heading)
            throws DocumentException {

        if (!hasText(heading)) {
            return;
        }

        Font font = FontFactory.getFont(
                FontFactory.HELVETICA,
                13,
                Font.BOLD,
                FOREST_GREEN
        );

        Paragraph paragraph = new Paragraph(heading, font);

        paragraph.setSpacingBefore(12);
        paragraph.setSpacingAfter(7);

        document.add(paragraph);
    }

    private void addParagraph(
            Document document,
            String text)
            throws DocumentException {

        if (!hasText(text)) {
            return;
        }

        Paragraph paragraph = new Paragraph(
                text,
                getBodyFont()
        );

        paragraph.setLeading(15);
        paragraph.setSpacingAfter(9);

        document.add(paragraph);
    }

    private void addList(
            Document document,
            List<String> items,
            boolean numbered)
            throws DocumentException {

        if (items == null) {
            return;
        }

        Font font = getBodyFont();

        for (int i = 0; i < items.size(); i++) {

            String item = items.get(i);

            if (!hasText(item)) {
                continue;
            }

            Paragraph paragraph = new Paragraph("", font);

            paragraph.setIndentationLeft(18);
            paragraph.setFirstLineIndent(-15);
            paragraph.setSpacingAfter(5);

            String marker = numbered
                    ? (i + 1) + ". "
                    : "\u2022 ";

            paragraph.add(new Chunk(marker));
            paragraph.add(new Chunk(item));

            document.add(paragraph);
        }
    }

    private void addTable(
            Document document,
            String heading,
            List<String> columns,
            List<List<String>> rows)
            throws DocumentException {

        if (columns == null || columns.isEmpty()) {
            return;
        }

        if (hasText(heading)) {
            addHeading(document, heading);
        }

        PdfPTable table = new PdfPTable(columns.size());

        table.setWidthPercentage(100);
        table.setSpacingBefore(5);
        table.setSpacingAfter(14);
        table.setHeaderRows(1);
        table.setSplitRows(true);
        table.setSplitLate(false);

        float[] widths = new float[columns.size()];

        for (int i = 0; i < widths.length; i++) {
            widths[i] = 1f;
        }

        table.setWidths(widths);

        Font headerFont = FontFactory.getFont(
                FontFactory.HELVETICA,
                9,
                Font.BOLD,
                Color.WHITE
        );

        Font cellFont = FontFactory.getFont(
                FontFactory.HELVETICA,
                8,
                Font.NORMAL,
                BODY_COLOR
        );

        // Table header
        for (String column : columns) {

            PdfPCell cell = new PdfPCell(
                    new Phrase(
                            column == null ? "" : column,
                            headerFont
                    )
            );

            cell.setBackgroundColor(HEADER_BLUE);
            cell.setHorizontalAlignment(
                    Element.ALIGN_CENTER
            );
            cell.setVerticalAlignment(
                    Element.ALIGN_MIDDLE
            );
            cell.setPadding(8);
            cell.setBorderColor(BORDER_BLUE);

            table.addCell(cell);
        }

        // Table rows
        if (rows != null) {

            for (int rowIndex = 0;
                    rowIndex < rows.size();
                    rowIndex++) {

                List<String> row = rows.get(rowIndex);

                for (int columnIndex = 0;
                        columnIndex < columns.size();
                        columnIndex++) {

                    String value = row != null
                            && columnIndex < row.size()
                            && row.get(columnIndex) != null
                            ? row.get(columnIndex)
                            : "";

                    PdfPCell cell = new PdfPCell(
                            new Phrase(value, cellFont)
                    );

                    cell.setBackgroundColor(
                            rowIndex % 2 == 0
                                    ? LIGHT_BLUE
                                    : Color.WHITE
                    );

                    cell.setVerticalAlignment(
                            Element.ALIGN_TOP
                    );

                    cell.setHorizontalAlignment(
                            Element.ALIGN_LEFT
                    );

                    cell.setPadding(7);
                    cell.setLeading(0, 1.25f);
                    cell.setBorderColor(BORDER_BLUE);
                    cell.setBorderWidth(0.6f);

                    table.addCell(cell);
                }
            }
        }

        document.add(table);
    }

    private Font getBodyFont() {

        return FontFactory.getFont(
                FontFactory.HELVETICA,
                10,
                Font.NORMAL,
                BODY_COLOR
        );
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
