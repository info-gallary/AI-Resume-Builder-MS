package com.resumebuilder.ai.controller;

import com.resumebuilder.ai.dto.*;
import com.resumebuilder.ai.service.AiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/generate-summary")
    public ResponseEntity<Map<String, String>> generateSummary(@RequestBody GenerateSummaryRequest request) {
        String summary = aiService.generateSummary(
                request.getFullName(),
                request.getTargetRole(),
                request.getExperienceSummary(),
                request.getSkills()
        );
        return ResponseEntity.ok(Map.of("result", summary));
    }

    @PostMapping("/enhance-bullets")
    public ResponseEntity<Map<String, String>> enhanceBullets(@RequestBody EnhanceBulletsRequest request) {
        String enhanced = aiService.enhanceBulletPoints(
                request.getJobTitle(),
                request.getCompany(),
                request.getBulletPoints()
        );
        return ResponseEntity.ok(Map.of("result", enhanced));
    }

    @PostMapping("/suggest-skills")
    public ResponseEntity<Map<String, String>> suggestSkills(@RequestBody SuggestSkillsRequest request) {
        String skills = aiService.suggestSkills(
                request.getTargetRole(),
                request.getCurrentSkills(),
                request.getExperience()
        );
        return ResponseEntity.ok(Map.of("result", skills));
    }

    @PostMapping("/improve-section")
    public ResponseEntity<Map<String, String>> improveSection(@RequestBody ImproveSectionRequest request) {
        String improved = aiService.improveSection(
                request.getSectionType(),
                request.getContent()
        );
        return ResponseEntity.ok(Map.of("result", improved));
    }

    @PostMapping("/generate-project-description")
    public ResponseEntity<Map<String, String>> generateProjectDescription(@RequestBody GenerateProjectDescRequest request) {
        String description = aiService.generateProjectDescription(
                request.getProjectName(),
                request.getTechnologies(),
                request.getBriefDescription()
        );
        return ResponseEntity.ok(Map.of("result", description));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "AI Service is running"));
    }
}
