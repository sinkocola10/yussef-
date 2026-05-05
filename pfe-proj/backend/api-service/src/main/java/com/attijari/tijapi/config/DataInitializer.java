package com.attijari.tijapi.config;

import com.attijari.tijapi.entity.Card;
import com.attijari.tijapi.entity.SavingPlan;
import com.attijari.tijapi.entity.UserAccount;
import com.attijari.tijapi.repository.CardRepository;
import com.attijari.tijapi.repository.SavingPlanRepository;
import com.attijari.tijapi.repository.UserAccountRepository;
import com.attijari.tijapi.repository.UserRefRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Random;

/**
 * هذا الملف هو "البستاني" الذي يزرع البذور الأولى في قاعدة البيانات.
 * عندما يبدأ البرنامج لأول مرة، يقوم بملء الجداول ببعض البيانات التجريبية (مثل بطاقات وحسابات وهمية) لكي نستطيع تجربة النظام.
 */
@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    public CommandLineRunner seedData(CardRepository cardRepository,
                                      UserAccountRepository userAccountRepository,
                                      UserRefRepository userRefRepository,
                                      SavingPlanRepository savingPlanRepository) {
        return args -> {
            // 1. زرع بذور البطاقات البنكية
            if (cardRepository.count() > 0) {
                log.info("Cards already seeded, skipping"); // إذا كانت البيانات موجودة مسبقاً، لا نفعل شيئاً
            } else {
                List<Long> cardUserIds = userRefRepository.findAll().stream()
                        .map(u -> u.getId())
                        .toList();
                if (!cardUserIds.isEmpty()) {
                    Random cardRnd = new Random(123);
                    for (int i = 0; i < 3; i++) {
                        String last4;
                        String expiry;
                        int attempts = 0;
                        // إنشاء أرقام عشوائية للبطاقات للتجربة
                        do {
                            last4 = String.format("%04d", 1000 + cardRnd.nextInt(9000));
                            LocalDate expDate = LocalDate.now().plusYears(2).plusMonths(i);
                            expiry = String.format("%02d/%02d", expDate.getMonthValue(), expDate.getYear() % 100);
                            if (!cardRepository.existsByLast4AndExpiry(last4, expiry)) break;
                            attempts++;
                        } while (attempts < 50);
                        
                        if (cardRepository.existsByLast4AndExpiry(last4, expiry)) continue;
                        
                        Card card = new Card();
                        card.setUserId(cardUserIds.get(cardRnd.nextInt(cardUserIds.size())));
                        card.setType(i % 2 == 0 ? "physical" : "virtual");
                        card.setLast4(last4);
                        card.setExpiry(expiry);
                        card.setStatus("active");
                        card.setBalanceOrLimit(BigDecimal.ZERO);
                        cardRepository.save(card); // حفظ البطاقة الوهمية
                    }
                    log.info("Seeded cards for existing users");
                }
            }

            // 2. التأكد من أن كل مستخدم لديه "حساب بنكي" حتى لو كان فارغاً
            userRefRepository.findAll().forEach(u -> {
                if (userAccountRepository.findByUserId(u.getId()).isEmpty()) {
                    UserAccount acc = new UserAccount();
                    acc.setUserId(u.getId());
                    acc.setBalance(BigDecimal.ZERO);
                    userAccountRepository.save(acc);
                }
            });
            log.info("Ensured user accounts exist for all users");

            // 3. إنشاء بعض "خطط الادخار" الوهمية للتجربة (مثل التوفير لشراء آيفون أو رحلة)
            if (savingPlanRepository.count() > 0) {
                log.info("Saving plans already seeded, skipping");
                return;
            }
            List<Long> planUserIds = userRefRepository.findAll().stream()
                    .map(u -> u.getId())
                    .toList();
            if (planUserIds.isEmpty()) return;
            
            SavingPlan p1 = new SavingPlan();
            p1.setUserId(planUserIds.get(0));
            p1.setName("New Iphone");
            p1.setMonthlySaving(new BigDecimal("5000"));
            p1.setCurrentAmount(new BigDecimal("40000"));
            p1.setTargetAmount(new BigDecimal("80000"));
            savingPlanRepository.save(p1);
            
            SavingPlan p2 = new SavingPlan();
            p2.setUserId(planUserIds.get(0));
            p2.setName("Vacation");
            p2.setMonthlySaving(new BigDecimal("1000"));
            p2.setCurrentAmount(new BigDecimal("27000"));
            p2.setTargetAmount(new BigDecimal("40000"));
            savingPlanRepository.save(p2);
            
            if (planUserIds.size() > 1) {
                SavingPlan p3 = new SavingPlan();
                p3.setUserId(planUserIds.get(1));
                p3.setName("Emergency Fund");
                p3.setMonthlySaving(new BigDecimal("1500"));
                p3.setCurrentAmount(new BigDecimal("12000"));
                p3.setTargetAmount(new BigDecimal("50000"));
                savingPlanRepository.save(p3);
            }
            log.info("Seeded saving plans for existing users");
        };
    }
}
