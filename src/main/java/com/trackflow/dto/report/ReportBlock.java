
package com.trackflow.dto.report;

import java.util.List;

public class ReportBlock {

    private String type;
    private String heading;
    private String text;
    private List<String> items;
    private List<String> columns;
    private List<List<String>> rows;
    // Optional table extras
    private List<String> rowColors;
    private List<Integer> columnWidths;
    private ReportStyle style;

    public ReportBlock() {
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getHeading() {
        return heading;
    }

    public void setHeading(String heading) {
        this.heading = heading;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public List<String> getItems() {
        return items;
    }

    public void setItems(List<String> items) {
        this.items = items;
    }

    public List<String> getColumns() {
        return columns;
    }

    public void setColumns(List<String> columns) {
        this.columns = columns;
    }

    public List<List<String>> getRows() {
        return rows;
    }

    public void setRows(List<List<String>> rows) {
        this.rows = rows;
    }

    public List<String> getRowColors() {
        return rowColors;
    }

    public void setRowColors(List<String> rowColors) {
        this.rowColors = rowColors;
    }

    public List<Integer> getColumnWidths() {
        return columnWidths;
    }

    public void setColumnWidths(List<Integer> columnWidths) {
        this.columnWidths = columnWidths;
    }

    public ReportStyle getStyle() {
        return style;
    }

    public void setStyle(ReportStyle style) {
        this.style = style;
    }

    // Move a whole table row to the next page instead of splitting it.
    private boolean keepRows;

    public boolean isKeepRows() {
        return keepRows;
    }

    public void setKeepRows(boolean keepRows) {
        this.keepRows = keepRows;
    }
}
