
package com.trackflow.dto.report;

import java.util.List;

public class GeneratedReport {

    private String title;
    private String subtitle;
    private List<ReportBlock> blocks;
    private ReportStyle style;

    public GeneratedReport() {
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSubtitle() {
        return subtitle;
    }

    public void setSubtitle(String subtitle) {
        this.subtitle = subtitle;
    }

    public ReportStyle getStyle() {
        return style;
    }

    public void setStyle(ReportStyle style) {
        this.style = style;
    }

    public List<ReportBlock> getBlocks() {
        return blocks;
    }

    public void setBlocks(List<ReportBlock> blocks) {
        this.blocks = blocks;
    }
}
