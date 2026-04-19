package com.resumebuilder.ai.dto;

public class ImproveSectionRequest {
    private String sectionType;
    private String content;

    public String getSectionType() { return sectionType; }
    public void setSectionType(String sectionType) { this.sectionType = sectionType; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
