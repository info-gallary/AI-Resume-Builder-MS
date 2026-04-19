package com.resumebuilder.ai.dto;

public class EnhanceBulletsRequest {
    private String jobTitle;
    private String company;
    private String bulletPoints;

    public String getJobTitle() { return jobTitle; }
    public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getBulletPoints() { return bulletPoints; }
    public void setBulletPoints(String bulletPoints) { this.bulletPoints = bulletPoints; }
}
