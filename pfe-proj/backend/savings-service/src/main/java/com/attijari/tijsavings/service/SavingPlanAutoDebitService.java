package com.attijari.tijsavings.service;

import com.attijari.tijsavings.entity.AccountTransaction;
import com.attijari.tijsavings.entity.SavingContribution;
import com.attijari.tijsavings.entity.SavingPlan;
import com.attijari.tijsavings.entity.UserAccount;
import com.attijari.tijsavings.repository.*;
import com.attijari.tijsavings.util.NextDebitAtCalculator;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
public class SavingPlanAutoDebitService {

    private final SavingPlanRepository savingPlanRepository;
    private final UserAccountRepository userAccountRepository;
    private final AccountTransactionRepository accountTransactionRepository;
    private final SavingContributionRepository savingContributionRepository;

    public SavingPlanAutoDebitService(SavingPlanRepository savingPlanRepository,
                                      UserAccountRepository userAccountRepository,
                                      AccountTransactionRepository accountTransactionRepository,
                                      SavingContributionRepository savingContributionRepository) {
        this.savingPlanRepository = savingPlanRepository;
        this.userAccountRepository = userAccountRepository;
        this.accountTransactionRepository = accountTransactionRepository;
        this.savingContributionRepository = savingContributionRepository;
    }

    @Scheduled(cron = "0 */15 * * * *")
    public void runScheduledDebits() {
        Instant now = Instant.now();
        List<SavingPlan> due = savingPlanRepository.findByAutoDebitEnabledTrueAndNextDebitAtBefore(now);
        for (SavingPlan plan : due) {
            if (plan.getCurrentAmount().compareTo(plan.getTargetAmount()) >= 0) continue;
            processPlan(plan, now);
        }
    }

    @Transactional
    public void processPlan(SavingPlan plan, Instant runAt) {
        BigDecimal amount = plan.getAmountPerPeriod();
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            scheduleNext(plan, runAt);
            return;
        }
        UserAccount account = userAccountRepository.findByUserId(plan.getUserId()).orElse(null);
        if (account == null || account.getBalance().compareTo(amount) < 0) {
            scheduleNext(plan, runAt);
            return;
        }
        account.setBalance(account.getBalance().subtract(amount));
        userAccountRepository.save(account);
        plan.setCurrentAmount(plan.getCurrentAmount().add(amount));
        plan.setNextDebitAt(NextDebitAtCalculator.computeNextAfter(
                runAt, plan.getPeriodType(), plan.getPeriodInterval(),
                plan.getDebitTime(), plan.getDebitDayOfWeek(), plan.getDebitDayOfMonth()).orElse(null));
        savingPlanRepository.save(plan);
        AccountTransaction tx = new AccountTransaction();
        tx.setUserId(plan.getUserId());
        tx.setAmount(amount);
        tx.setType("SAVING_DEPOSIT");
        accountTransactionRepository.save(tx);
        SavingContribution contrib = new SavingContribution();
        contrib.setSavingPlanId(plan.getId());
        contrib.setUserId(plan.getUserId());
        contrib.setAmount(amount);
        contrib.setType("AUTO_DEBIT");
        savingContributionRepository.save(contrib);
    }

    private void scheduleNext(SavingPlan plan, Instant runAt) {
        plan.setNextDebitAt(NextDebitAtCalculator.computeNextAfter(
                runAt, plan.getPeriodType(), plan.getPeriodInterval(),
                plan.getDebitTime(), plan.getDebitDayOfWeek(), plan.getDebitDayOfMonth()).orElse(null));
        savingPlanRepository.save(plan);
    }
}
