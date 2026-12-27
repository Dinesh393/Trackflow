package com.trackflow.service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.Locale;
import java.util.Map;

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
import org.openpdf.text.pdf.ColumnText;
import org.openpdf.text.pdf.PdfPCell;
import org.openpdf.text.pdf.PdfPTable;
import org.openpdf.text.pdf.PdfPageEventHelper;
import org.openpdf.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import com.trackflow.dto.report.GeneratedReport;
import com.trackflow.dto.report.ReportBlock;
import com.trackflow.dto.report.ReportStyle;

/**
 * Renders a generated report. Colors, fonts and layout come from the user's
 * style choices first, then from the AI, then from a plain default.
 */
@Service
public class ReportPDFService {

    private static final Color TITLE = new Color(25, 45, 35);
    private static final Color HEADING = new Color(31, 78, 60);
    private static final Color MUTED = new Color(105, 115, 110);
    private static final Color BODY = new Color(45, 50, 55);
    private static final Color HEADER_FILL = new Color(235, 237, 236);
    private static final Color BORDER = new Color(190, 195, 192);

    private static final Map<String, Color> NAMED_COLORS = Map.ofEntries(
            Map.entry("black", Color.BLACK),
            Map.entry("white", Color.WHITE),
            Map.entry("red", new Color(198, 40, 40)),
            Map.entry("green", new Color(46, 125, 50)),
            Map.entry("blue", new Color(21, 101, 192)),
            Map.entry("yellow", new Color(253, 216, 53)),
            Map.entry("orange", new Color(239, 108, 0)),
            Map.entry("purple", new Color(106, 27, 154)),
            Map.entry("pink", new Color(216, 27, 96)),
            Map.entry("gray", new Color(117, 117, 117)),
            Map.entry("grey", new Color(117, 117, 117)));

    public byte[] generatePDF(GeneratedReport report, ReportStyle userStyle) {

        if (report == null) {
            throw new IllegalArgumentException("Report cannot be null.");
        }

        ReportStyle style = merge(report.getStyle(), userStyle);

        try (ByteArrayOutputStream output = new ByteArrayOutputStream()) {

            Document document = new Document(pageSize(report, style), 42, 42, 45, 45);
            PdfWriter writer = PdfWriter.getInstance(document, output);

            if (Boolean.TRUE.equals(style.getShowPageNumbers())) {
                writer.setPageEvent(new PageNumbers());
            }

            document.open();
            addTitle(document, report, style);

            if (report.getBlocks() != null) {
                for (ReportBlock block : report.getBlocks()) {
                    if (block != null && block.getType() != null) {
                        renderBlock(document, block, style, userStyle);
                    }
                }
            }

            document.close();
            return output.toByteArray();

        } catch (DocumentException | IOException exception) {
            throw new IllegalStateException("Unable to generate PDF report.", exception);
        }
    }

    private Rectangle pageSize(GeneratedReport report, ReportStyle style) {

        if ("LANDSCAPE".equalsIgnoreCase(style.getOrientation())) {
            return PageSize.A4.rotate();
        }
        if ("PORTRAIT".equalsIgnoreCase(style.getOrientation())) {
            return PageSize.A4;
        }

        // Automatic: only wide tables need a landscape page.
        boolean wide = report.getBlocks() != null
                && report.getBlocks().stream().anyMatch(block ->
                        block != null
                        && block.getColumns() != null
                        && block.getColumns().size() > 4);

        return wide ? PageSize.A4.rotate() : PageSize.A4;
    }

    private void addTitle(Document document, GeneratedReport report, ReportStyle style)
            throws DocumentException {

        int alignment = "LEFT".equalsIgnoreCase(style.getTitleAlignment())
                ? Element.ALIGN_LEFT
                : "RIGHT".equalsIgnoreCase(style.getTitleAlignment())
                        ? Element.ALIGN_RIGHT
                        : Element.ALIGN_CENTER;

        Paragraph title = new Paragraph(report.getTitle(),
                font(style, size(style) + 10, Font.BOLD, color(style.getTitleColor(), TITLE)));
        title.setAlignment(alignment);
        title.setSpacingAfter(8);
        document.add(title);

        if (hasText(report.getSubtitle())) {
            Paragraph subtitle = new Paragraph(report.getSubtitle(),
                    font(style, size(style), Font.NORMAL, MUTED));
            subtitle.setAlignment(alignment);
            subtitle.setSpacingAfter(18);
            document.add(subtitle);
        }
    }

    private void renderBlock(Document document, ReportBlock block,
            ReportStyle style, ReportStyle userStyle) throws DocumentException {

        switch (block.getType().toUpperCase(Locale.ROOT)) {
            case "HEADING" -> addHeading(document, block.getHeading(), style);
            case "PARAGRAPH" -> addParagraph(document, block.getText(), style);
            case "BULLET_LIST" -> addList(document, block.getItems(), false, style);
            case "NUMBERED_LIST" -> addList(document, block.getItems(), true, style);
            case "TABLE" -> addTable(document, block,
                    // A table's own style beats the report style, never the user's.
                    merge(merge(style, block.getStyle()), userStyle));
            case "SPACER" -> document.add(new Paragraph(" "));
            case "PAGE_BREAK" -> document.newPage();
            default -> throw new IllegalArgumentException(
                    "Unsupported report block: " + block.getType());
        }
    }

    private void addHeading(Document document, String heading, ReportStyle style)
            throws DocumentException {

        if (!hasText(heading)) {
            return;
        }

        Paragraph paragraph = new Paragraph(heading,
                font(style, size(style) + 3, Font.BOLD, color(style.getHeadingColor(), HEADING)));
        paragraph.setSpacingBefore(12);
        paragraph.setSpacingAfter(7);
        document.add(paragraph);
    }

    private void addParagraph(Document document, String text, ReportStyle style)
            throws DocumentException {

        if (!hasText(text)) {
            return;
        }

        Paragraph paragraph = new Paragraph(text, bodyFont(style));
        paragraph.setLeading(size(style) * 1.5f);
        paragraph.setSpacingAfter(9);
        document.add(paragraph);
    }

    private void addList(Document document, List<String> items, boolean numbered,
            ReportStyle style) throws DocumentException {

        if (items == null) {
            return;
        }

        Font font = bodyFont(style);
        int number = 1;

        for (String item : items) {
            if (!hasText(item)) {
                continue;
            }

            Paragraph paragraph = new Paragraph("", font);
            paragraph.setIndentationLeft(18);
            paragraph.setFirstLineIndent(-15);
            paragraph.setSpacingAfter(5);
            paragraph.add(new Chunk(numbered ? (number++) + ". " : "\u2022 ", font));
            paragraph.add(new Chunk(item, font));
            document.add(paragraph);
        }
    }

    private void addTable(Document document, ReportBlock block, ReportStyle style)
            throws DocumentException {

        List<String> columns = block.getColumns();
        List<List<String>> rows = block.getRows();

        if (columns == null || columns.isEmpty()) {
            return;
        }

        addHeading(document, block.getHeading(), style);

        PdfPTable table = new PdfPTable(columns.size());
        table.setWidthPercentage(100);
        table.setSpacingBefore(5);
        table.setSpacingAfter(14);
        table.setHeaderRows(1);
        table.setSplitRows(true);
        table.setSplitLate(block.isKeepRows());
        table.setWidths(widths(block.getColumnWidths(), columns.size()));

        Color headerFill = color(style.getTableHeaderColor(), HEADER_FILL);
        Color headerText = color(style.getTableHeaderTextColor(), readableOn(headerFill));
        Font headerFont = font(style, size(style) - 1, Font.BOLD, headerText);

        for (String column : columns) {
            PdfPCell cell = cell(column, headerFont, headerFill, style);
            cell.setHorizontalAlignment(Element.ALIGN_CENTER);
            cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            table.addCell(cell);
        }

        Color rowFill = color(style.getRowColor(), Color.WHITE);
        Color alternateFill = color(style.getAlternateRowColor(), rowFill);

        for (int r = 0; rows != null && r < rows.size(); r++) {
            List<String> row = rows.get(r);

            Color fill = r % 2 == 0 ? rowFill : alternateFill;
            if (block.getRowColors() != null && r < block.getRowColors().size()) {
                fill = color(block.getRowColors().get(r), fill);
            }

            Color textColor = color(style.getTableTextColor(), readableOn(fill));
            Font cellFont = font(style, size(style) - 2, Font.NORMAL, textColor);

            for (int c = 0; c < columns.size(); c++) {
                String value = row != null && c < row.size() ? row.get(c) : "";
                table.addCell(cell(value, cellFont, fill, style));
            }
        }

        document.add(table);
    }

    private PdfPCell cell(String value, Font font, Color fill, ReportStyle style) {
        PdfPCell cell = new PdfPCell(new Phrase(value == null ? "" : value, font));
        cell.setBackgroundColor(fill);
        cell.setPadding(7);
        cell.setLeading(0, 1.25f);

        if (Boolean.FALSE.equals(style.getShowBorders())) {
            cell.setBorder(Rectangle.NO_BORDER);
        } else {
            cell.setBorderColor(color(style.getBorderColor(), BORDER));
            cell.setBorderWidth(0.6f);
        }
        return cell;
    }

    private float[] widths(List<Integer> requested, int count) {
        float[] widths = new float[count];
        for (int i = 0; i < count; i++) {
            Integer value = requested != null && requested.size() == count
                    ? requested.get(i) : null;
            widths[i] = value != null && value > 0 ? value : 1f;
        }
        return widths;
    }

    private static ReportStyle merge(ReportStyle base, ReportStyle override) {
        ReportStyle result = new ReportStyle();

        for (ReportStyle source : new ReportStyle[] { base, override }) {
            if (source == null) {
                continue;
            }
            if (hasText(source.getTableHeaderColor())) result.setTableHeaderColor(source.getTableHeaderColor());
            if (hasText(source.getTableHeaderTextColor())) result.setTableHeaderTextColor(source.getTableHeaderTextColor());
            if (hasText(source.getRowColor())) {
                result.setRowColor(source.getRowColor());
                // A chosen row color without stripes means one solid color.
                result.setAlternateRowColor(source.getAlternateRowColor());
            }
            if (hasText(source.getAlternateRowColor())) result.setAlternateRowColor(source.getAlternateRowColor());
            if (hasText(source.getTableTextColor())) result.setTableTextColor(source.getTableTextColor());
            if (hasText(source.getBorderColor())) result.setBorderColor(source.getBorderColor());
            if (hasText(source.getTitleColor())) result.setTitleColor(source.getTitleColor());
            if (hasText(source.getHeadingColor())) result.setHeadingColor(source.getHeadingColor());
            if (hasText(source.getTextColor())) result.setTextColor(source.getTextColor());
            if (hasText(source.getFontFamily())) result.setFontFamily(source.getFontFamily());
            if (hasText(source.getOrientation())) result.setOrientation(source.getOrientation());
            if (hasText(source.getTitleAlignment())) result.setTitleAlignment(source.getTitleAlignment());
            if (source.getFontSize() != null) result.setFontSize(source.getFontSize());
            if (source.getShowBorders() != null) result.setShowBorders(source.getShowBorders());
            if (source.getShowPageNumbers() != null) result.setShowPageNumbers(source.getShowPageNumbers());
        }
        return result;
    }

    // Invalid or missing values fall back rather than failing the report.
    private static Color color(String value, Color fallback) {
        if (!hasText(value)) {
            return fallback;
        }
        String text = value.trim().toLowerCase(Locale.ROOT);

        if (text.matches("#[0-9a-f]{6}")) {
            return Color.decode(text);
        }
        return NAMED_COLORS.getOrDefault(text, fallback);
    }

    private static Color readableOn(Color fill) {
        double brightness = 0.299 * fill.getRed()
                + 0.587 * fill.getGreen()
                + 0.114 * fill.getBlue();
        return brightness < 140 ? Color.WHITE : BODY;
    }

    private static int size(ReportStyle style) {
        int size = style.getFontSize() == null ? 10 : style.getFontSize();
        return Math.max(8, Math.min(16, size));
    }

    private Font bodyFont(ReportStyle style) {
        return font(style, size(style), Font.NORMAL, color(style.getTextColor(), BODY));
    }

    private Font font(ReportStyle style, int size, int weight, Color color) {
        String family = style.getFontFamily() == null
                ? "" : style.getFontFamily().toUpperCase(Locale.ROOT);

        String name = family.startsWith("TIMES") ? FontFactory.TIMES_ROMAN
                : family.startsWith("COURIER") ? FontFactory.COURIER
                : FontFactory.HELVETICA;

        return FontFactory.getFont(name, size, weight, color);
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private static final class PageNumbers extends PdfPageEventHelper {
        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            Phrase number = new Phrase("Page " + writer.getPageNumber(),
                    FontFactory.getFont(FontFactory.HELVETICA, 8, Font.NORMAL, MUTED));

            ColumnText.showTextAligned(writer.getDirectContent(), Element.ALIGN_CENTER,
                    number, document.getPageSize().getWidth() / 2, 24, 0);
        }
    }
}
