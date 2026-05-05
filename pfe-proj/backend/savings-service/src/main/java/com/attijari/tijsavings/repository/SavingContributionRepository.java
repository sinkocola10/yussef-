package com.attijari.tijsavings.repository;

import com.attijari.tijsavings.entity.SavingContribution;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SavingContributionRepository extends JpaRepository<SavingContribution, Long> {

    List<SavingContribution> findBySavingPlanIdOrderByCreatedAtDesc(Long savingPlanId);
}
