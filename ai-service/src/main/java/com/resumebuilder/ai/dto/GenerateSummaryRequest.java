package com.resumebuilder.ai.dto;

public class GenerateSummaryRequest {
    private String fullName;
    private String targetRole;
    private String experienceSummary;
    private String skills;

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getTargetRole() { return targetRole; }
    public void setTargetRole(String targetRole) { this.targetRole = targetRole; }
    public String getExperienceSummary() { return experienceSummary; }
    public void setExperienceSummary(String experienceSummary) { this.experienceSummary = experienceSummary; }
    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }
}
