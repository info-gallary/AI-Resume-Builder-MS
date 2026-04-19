package com.resumebuilder.ai.dto;

public class SuggestSkillsRequest {
    private String targetRole;
    private String currentSkills;
    private String experience;

    public String getTargetRole() { return targetRole; }
    public void setTargetRole(String targetRole) { this.targetRole = targetRole; }
    public String getCurrentSkills() { return currentSkills; }
    public void setCurrentSkills(String currentSkills) { this.currentSkills = currentSkills; }
    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }
}
