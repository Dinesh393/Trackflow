
package com.trackflow.dto.report;

import java.util.List;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ReportPreviewRequest {

    @NotNull(message = "Report type is required.")
    private ReportType reportType;

    private String month;

    private Integer projectId;

    private Integer taskId;

    
    @Size(max = 10000, message = "Instructions cannot exceed 2000 characters.")
    private String prompt;

    // Choices made in the style controls. They override what the AI picked.
    private ReportStyle style;

    public ReportPreviewRequest() {
    }

    public ReportStyle getStyle() {
        return style;
    }

    public void setStyle(ReportStyle style) {
        this.style = style;
    }

    public ReportType getReportType() {
        return reportType;
    }

    public void setReportType(ReportType reportType) {
        this.reportType = reportType;
    }

    public String getMonth() {
        return month;
    }

    public void setMonth(String month) {
        this.month = month;
    }

    public Integer getProjectId() {
        return projectId;
    }

    public void setProjectId(Integer projectId) {
        this.projectId = projectId;
    }

    public Integer getTaskId() {
        return taskId;
    }

    public void setTaskId(Integer taskId) {
        this.taskId = taskId;
    }

    public String getPrompt() {
        return prompt;
    }

    public void setPrompt(String prompt) {
        this.prompt = prompt;
    }

    private List<Integer> workspaceIds;

    public List<Integer> getWorkspaceIds() {
        return workspaceIds;
    }

    public void setWorkspaceIds(List<Integer> workspaceIds) {
        this.workspaceIds = workspaceIds;
    }
}
