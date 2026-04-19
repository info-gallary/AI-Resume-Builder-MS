package com.resumebuilder.ai.service;

import com.resumebuilder.ai.client.GroqClient;
import org.springframework.stereotype.Service;

@Service
public class AiService {

    private final GroqClient groqClient;

    public AiService(GroqClient groqClient) {
        this.groqClient = groqClient;
    }

    public String generateSummary(String fullName, String targetRole, String experienceSummary, String skills) {
        String systemPrompt = """
            You are an expert professional resume writer with 15+ years of experience crafting ATS-optimized resumes.
            Your task is to write a compelling professional summary for a resume.
            
            Rules:
            - Write in third person or use implied first person (no "I")
            - Keep it to 3-4 sentences maximum
            - Include quantifiable achievements if possible
            - Use strong action-oriented language
            - Make it ATS-friendly with relevant keywords
            - Return ONLY the summary text, no quotes, no labels, no extra formatting
            """;

        String userMessage = String.format("""
            Write a professional summary for:
            Name: %s
            Target Role: %s
            Experience: %s
            Key Skills: %s
            """, fullName, targetRole, experienceSummary, skills);

        return groqClient.chat(systemPrompt, userMessage);
    }

    public String enhanceBulletPoints(String jobTitle, String company, String currentBullets) {
        String systemPrompt = """
            You are an expert resume writer specializing in impactful bullet points.
            
            Rules:
            - Start each bullet with a strong action verb (Led, Developed, Optimized, etc.)
            - Include quantifiable metrics where possible (%, $, numbers)
            - Use the STAR method (Situation, Task, Action, Result)
            - Keep each bullet point to 1-2 lines
            - Make them ATS-friendly
            - Return bullet points separated by newlines
            - Do NOT include bullet symbols (•, -, *), just the text
            - Return ONLY the enhanced bullet points, nothing else
            """;

        String userMessage = String.format("""
            Enhance these bullet points for the role of %s at %s:
            
            %s
            """, jobTitle, company, currentBullets);

        return groqClient.chat(systemPrompt, userMessage);
    }

    public String suggestSkills(String targetRole, String currentSkills, String experience) {
        String systemPrompt = """
            You are a career advisor and resume optimization expert.
            
            Rules:
            - Suggest 10-15 relevant skills for the target role
            - Include both technical and soft skills
            - Prioritize skills that are most in-demand for the role
            - Consider the candidate's existing experience
            - Return skills as a comma-separated list
            - Return ONLY the skills list, nothing else
            """;

        String userMessage = String.format("""
            Suggest relevant skills for:
            Target Role: %s
            Current Skills: %s
            Experience Summary: %s
            """, targetRole, currentSkills, experience);

        return groqClient.chat(systemPrompt, userMessage);
    }

    public String improveSection(String sectionType, String content) {
        String systemPrompt = """
            You are an expert resume writer. Improve the following resume section content.
            
            Rules:
            - Make it more professional and impactful
            - Use strong, active language
            - Ensure ATS compatibility
            - Maintain the original meaning and facts
            - Return ONLY the improved content, nothing else
            """;

        String userMessage = String.format("""
            Improve this %s section:
            
            %s
            """, sectionType, content);

        return groqClient.chat(systemPrompt, userMessage);
    }

    public String generateProjectDescription(String projectName, String technologies, String briefDescription) {
        String systemPrompt = """
            You are an expert technical resume writer.
            
            Rules:
            - Write a concise but impactful project description (2-3 sentences)
            - Highlight technical complexity and impact
            - Mention key technologies naturally
            - Focus on what was built and the outcome
            - Return ONLY the description text, nothing else
            """;

        String userMessage = String.format("""
            Write a project description for:
            Project: %s
            Technologies: %s
            Brief: %s
            """, projectName, technologies, briefDescription);

        return groqClient.chat(systemPrompt, userMessage);
    }
}
