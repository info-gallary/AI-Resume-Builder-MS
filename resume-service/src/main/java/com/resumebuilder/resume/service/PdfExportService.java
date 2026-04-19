package com.resumebuilder.resume.service;

import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfWriter;
import com.lowagie.text.pdf.draw.LineSeparator;
import com.resumebuilder.resume.model.*;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;

@Service
public class PdfExportService {

    private static final Font TITLE_FONT = new Font(Font.HELVETICA, 22, Font.BOLD, new Color(30, 30, 30));
    private static final Font HEADING_FONT = new Font(Font.HELVETICA, 13, Font.BOLD, new Color(55, 65, 81));
    private static final Font SUBHEADING_FONT = new Font(Font.HELVETICA, 11, Font.BOLD, new Color(31, 41, 55));
    private static final Font BODY_FONT = new Font(Font.HELVETICA, 10, Font.NORMAL, new Color(75, 85, 99));
    private static final Font SMALL_FONT = new Font(Font.HELVETICA, 9, Font.NORMAL, new Color(107, 114, 128));
    private static final Font LINK_FONT = new Font(Font.HELVETICA, 9, Font.NORMAL, new Color(79, 70, 229));
    private static final Color ACCENT_COLOR = new Color(79, 70, 229);

    public byte[] generatePdf(Resume resume) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 50, 50, 40, 40);
            PdfWriter.getInstance(document, baos);
            document.open();

            // Header - Name
            Paragraph name = new Paragraph(resume.getFullName() != null ? resume.getFullName() : "Your Name", TITLE_FONT);
            name.setAlignment(Element.ALIGN_CENTER);
            document.add(name);

            // Contact info line
            StringBuilder contactLine = new StringBuilder();
            if (resume.getEmail() != null && !resume.getEmail().isEmpty())
                contactLine.append(resume.getEmail());
            if (resume.getPhone() != null && !resume.getPhone().isEmpty()) {
                if (contactLine.length() > 0) contactLine.append("  •  ");
                contactLine.append(resume.getPhone());
            }
            if (resume.getLinkedIn() != null && !resume.getLinkedIn().isEmpty()) {
                if (contactLine.length() > 0) contactLine.append("  •  ");
                contactLine.append(resume.getLinkedIn());
            }
            if (resume.getGithub() != null && !resume.getGithub().isEmpty()) {
                if (contactLine.length() > 0) contactLine.append("  •  ");
                contactLine.append(resume.getGithub());
            }

            Paragraph contact = new Paragraph(contactLine.toString(), SMALL_FONT);
            contact.setAlignment(Element.ALIGN_CENTER);
            contact.setSpacingAfter(10);
            document.add(contact);

            addSeparator(document);

            // Summary
            if (resume.getSummary() != null && !resume.getSummary().isEmpty()) {
                addSectionHeading(document, "PROFESSIONAL SUMMARY");
                Paragraph summary = new Paragraph(resume.getSummary(), BODY_FONT);
                summary.setSpacingAfter(10);
                document.add(summary);
            }

            // Experience
            if (resume.getExperiences() != null && !resume.getExperiences().isEmpty()) {
                addSectionHeading(document, "EXPERIENCE");
                for (Experience exp : resume.getExperiences()) {
                    Paragraph titleLine = new Paragraph();
                    titleLine.add(new Chunk(exp.getTitle() != null ? exp.getTitle() : "", SUBHEADING_FONT));
                    titleLine.add(new Chunk("  —  " + (exp.getCompany() != null ? exp.getCompany() : ""), BODY_FONT));
                    document.add(titleLine);

                    String dateStr = (exp.getStartDate() != null ? exp.getStartDate() : "") +
                            " - " + (exp.isCurrentRole() ? "Present" : (exp.getEndDate() != null ? exp.getEndDate() : ""));
                    if (exp.getLocation() != null && !exp.getLocation().isEmpty()) {
                        dateStr += "  |  " + exp.getLocation();
                    }
                    Paragraph dates = new Paragraph(dateStr, SMALL_FONT);
                    dates.setSpacingAfter(3);
                    document.add(dates);

                    if (exp.getDescription() != null && !exp.getDescription().isEmpty()) {
                        String[] bullets = exp.getDescription().split("\n");
                        for (String bullet : bullets) {
                            String b = bullet.trim();
                            if (!b.isEmpty()) {
                                Paragraph bp = new Paragraph("•  " + b, BODY_FONT);
                                bp.setIndentationLeft(15);
                                document.add(bp);
                            }
                        }
                    }
                    document.add(new Paragraph(" ", SMALL_FONT));
                }
            }

            // Education
            if (resume.getEducations() != null && !resume.getEducations().isEmpty()) {
                addSectionHeading(document, "EDUCATION");
                for (Education edu : resume.getEducations()) {
                    Paragraph degLine = new Paragraph();
                    degLine.add(new Chunk(edu.getDegree() != null ? edu.getDegree() : "", SUBHEADING_FONT));
                    if (edu.getFieldOfStudy() != null && !edu.getFieldOfStudy().isEmpty()) {
                        degLine.add(new Chunk(" in " + edu.getFieldOfStudy(), BODY_FONT));
                    }
                    document.add(degLine);

                    Paragraph instLine = new Paragraph(
                            (edu.getInstitution() != null ? edu.getInstitution() : "") +
                                    (edu.getStartDate() != null ? "  |  " + edu.getStartDate() + " - " + (edu.getEndDate() != null ? edu.getEndDate() : "Present") : ""),
                            SMALL_FONT);
                    instLine.setSpacingAfter(3);
                    document.add(instLine);

                    if (edu.getGpa() != null && !edu.getGpa().isEmpty()) {
                        document.add(new Paragraph("GPA: " + edu.getGpa(), BODY_FONT));
                    }
                    document.add(new Paragraph(" ", SMALL_FONT));
                }
            }

            // Skills
            if (resume.getSkills() != null && !resume.getSkills().isEmpty()) {
                addSectionHeading(document, "SKILLS");
                StringBuilder skillStr = new StringBuilder();
                for (int i = 0; i < resume.getSkills().size(); i++) {
                    skillStr.append(resume.getSkills().get(i).getName());
                    if (i < resume.getSkills().size() - 1) skillStr.append("  •  ");
                }
                Paragraph skills = new Paragraph(skillStr.toString(), BODY_FONT);
                skills.setSpacingAfter(10);
                document.add(skills);
            }

            // Projects
            if (resume.getProjects() != null && !resume.getProjects().isEmpty()) {
                addSectionHeading(document, "PROJECTS");
                for (Project project : resume.getProjects()) {
                    Paragraph projName = new Paragraph(project.getName() != null ? project.getName() : "", SUBHEADING_FONT);
                    document.add(projName);

                    if (project.getTechnologies() != null && !project.getTechnologies().isEmpty()) {
                        Paragraph tech = new Paragraph("Tech: " + project.getTechnologies(), SMALL_FONT);
                        tech.setSpacingAfter(2);
                        document.add(tech);
                    }

                    if (project.getDescription() != null && !project.getDescription().isEmpty()) {
                        Paragraph desc = new Paragraph(project.getDescription(), BODY_FONT);
                        desc.setSpacingAfter(3);
                        document.add(desc);
                    }

                    if (project.getLink() != null && !project.getLink().isEmpty()) {
                        Paragraph link = new Paragraph(project.getLink(), LINK_FONT);
                        link.setSpacingAfter(5);
                        document.add(link);
                    }
                    document.add(new Paragraph(" ", SMALL_FONT));
                }
            }

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF", e);
        }
    }

    private void addSectionHeading(Document document, String text) throws DocumentException {
        Paragraph heading = new Paragraph(text, HEADING_FONT);
        heading.setSpacingBefore(8);
        heading.setSpacingAfter(5);
        document.add(heading);
        addSeparator(document);
    }

    private void addSeparator(Document document) throws DocumentException {
        LineSeparator separator = new LineSeparator();
        separator.setLineColor(new Color(209, 213, 219));
        separator.setLineWidth(0.5f);
        document.add(new Chunk(separator));
    }
}
