package com.trackflow.dto.report;

/**
 * Optional PDF presentation settings. Colors are "#RRGGBB" or a basic color name.
 * Any field left null falls back to the plain default look.
 */
public class ReportStyle {

    private String tableHeaderColor;
    private String tableHeaderTextColor;
    private String rowColor;
    private String alternateRowColor;
    private String tableTextColor;
    private String borderColor;
    private String titleColor;
    private String headingColor;
    private String textColor;
    private String fontFamily;
    private String orientation;
    private String titleAlignment;
    private Integer fontSize;
    private Boolean showBorders;
    private Boolean showPageNumbers;

    public String getTableHeaderColor() {
        return tableHeaderColor;
    }

    public void setTableHeaderColor(String tableHeaderColor) {
        this.tableHeaderColor = tableHeaderColor;
    }

    public String getTableHeaderTextColor() {
        return tableHeaderTextColor;
    }

    public void setTableHeaderTextColor(String tableHeaderTextColor) {
        this.tableHeaderTextColor = tableHeaderTextColor;
    }

    public String getRowColor() {
        return rowColor;
    }

    public void setRowColor(String rowColor) {
        this.rowColor = rowColor;
    }

    public String getAlternateRowColor() {
        return alternateRowColor;
    }

    public void setAlternateRowColor(String alternateRowColor) {
        this.alternateRowColor = alternateRowColor;
    }

    public String getTableTextColor() {
        return tableTextColor;
    }

    public void setTableTextColor(String tableTextColor) {
        this.tableTextColor = tableTextColor;
    }

    public String getBorderColor() {
        return borderColor;
    }

    public void setBorderColor(String borderColor) {
        this.borderColor = borderColor;
    }

    public String getTitleColor() {
        return titleColor;
    }

    public void setTitleColor(String titleColor) {
        this.titleColor = titleColor;
    }

    public String getHeadingColor() {
        return headingColor;
    }

    public void setHeadingColor(String headingColor) {
        this.headingColor = headingColor;
    }

    public String getTextColor() {
        return textColor;
    }

    public void setTextColor(String textColor) {
        this.textColor = textColor;
    }

    public String getFontFamily() {
        return fontFamily;
    }

    public void setFontFamily(String fontFamily) {
        this.fontFamily = fontFamily;
    }

    public String getOrientation() {
        return orientation;
    }

    public void setOrientation(String orientation) {
        this.orientation = orientation;
    }

    public String getTitleAlignment() {
        return titleAlignment;
    }

    public void setTitleAlignment(String titleAlignment) {
        this.titleAlignment = titleAlignment;
    }

    public Integer getFontSize() {
        return fontSize;
    }

    public void setFontSize(Integer fontSize) {
        this.fontSize = fontSize;
    }

    public Boolean getShowBorders() {
        return showBorders;
    }

    public void setShowBorders(Boolean showBorders) {
        this.showBorders = showBorders;
    }

    public Boolean getShowPageNumbers() {
        return showPageNumbers;
    }

    public void setShowPageNumbers(Boolean showPageNumbers) {
        this.showPageNumbers = showPageNumbers;
    }
}
