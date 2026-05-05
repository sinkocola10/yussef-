package com.attijari.tijapi.repository;

import com.attijari.tijapi.entity.SavingPlan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;

public interface SavingPlanRepository extends JpaRepository<SavingPlan, Long> {

    List<SavingPlan> findByUserIdOrderByIdDesc(Long userId);

    List<SavingPlan> findByAutoDebitEnabledTrueAndNextDebitAtBefore(Instant time);
}
