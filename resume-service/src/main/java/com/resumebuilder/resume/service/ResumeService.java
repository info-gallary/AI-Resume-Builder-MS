package com.resumebuilder.resume.service;

import com.resumebuilder.resume.model.*;
import com.resumebuilder.resume.repository.ResumeRepository;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final EntityManager entityManager;

    public ResumeService(ResumeRepository resumeRepository, EntityManager entityManager) {
        this.resumeRepository = resumeRepository;
        this.entityManager = entityManager;
    }

    public List<Resume> getAllResumes() {
        return resumeRepository.findAllByOrderByUpdatedAtDesc();
    }

    public Resume getResumeById(Long id) {
        return resumeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resume not found with id: " + id));
    }

    @Transactional
    public Resume createResume(Resume resume) {
        linkChildren(resume);
        return resumeRepository.save(resume);
    }

    @Transactional
    public Resume updateResume(Long id, Resume updatedResume) {
        Resume existing = getResumeById(id);

        // Update simple fields
        existing.setFullName(updatedResume.getFullName());
        existing.setEmail(updatedResume.getEmail());
        existing.setPhone(updatedResume.getPhone());
        existing.setLinkedIn(updatedResume.getLinkedIn());
        existing.setGithub(updatedResume.getGithub());
        existing.setWebsite(updatedResume.getWebsite());
        existing.setSummary(updatedResume.getSummary());
        existing.setTargetRole(updatedResume.getTargetRole());

        // Replace child collections: clear, flush to delete, then add new
        existing.getEducations().clear();
        existing.getExperiences().clear();
        existing.getSkills().clear();
        existing.getProjects().clear();
        entityManager.flush();

        // Add new educations
        if (updatedResume.getEducations() != null) {
            for (Education edu : updatedResume.getEducations()) {
                edu.setId(null);
                edu.setResume(existing);
                existing.getEducations().add(edu);
            }
        }

        // Add new experiences
        if (updatedResume.getExperiences() != null) {
            for (Experience exp : updatedResume.getExperiences()) {
                exp.setId(null);
                exp.setResume(existing);
                existing.getExperiences().add(exp);
            }
        }

        // Add new skills
        if (updatedResume.getSkills() != null) {
            for (Skill skill : updatedResume.getSkills()) {
                skill.setId(null);
                skill.setResume(existing);
                existing.getSkills().add(skill);
            }
        }

        // Add new projects
        if (updatedResume.getProjects() != null) {
            for (Project project : updatedResume.getProjects()) {
                project.setId(null);
                project.setResume(existing);
                existing.getProjects().add(project);
            }
        }

        return resumeRepository.save(existing);
    }

    @Transactional
    public void deleteResume(Long id) {
        resumeRepository.deleteById(id);
    }

    private void linkChildren(Resume resume) {
        if (resume.getEducations() != null) {
            resume.getEducations().forEach(e -> e.setResume(resume));
        }
        if (resume.getExperiences() != null) {
            resume.getExperiences().forEach(e -> e.setResume(resume));
        }
        if (resume.getSkills() != null) {
            resume.getSkills().forEach(s -> s.setResume(resume));
        }
        if (resume.getProjects() != null) {
            resume.getProjects().forEach(p -> p.setResume(resume));
        }
    }
}
