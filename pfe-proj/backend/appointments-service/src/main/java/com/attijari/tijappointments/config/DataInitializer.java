package com.attijari.tijappointments.config;

import com.attijari.tijappointments.entity.Appointment;
import com.attijari.tijappointments.entity.Branch;
import com.attijari.tijappointments.entity.Service;
import com.attijari.tijappointments.repository.AppointmentRepository;
import com.attijari.tijappointments.repository.BranchRepository;
import com.attijari.tijappointments.repository.ServiceRepository;
import com.attijari.tijappointments.repository.UserRefRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Random;

@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);
    private static final String[] STATUSES = { "upcoming", "upcoming", "completed", "cancelled" };
    private static final LocalTime[] TIMES = {
            LocalTime.of(9, 0), LocalTime.of(10, 0), LocalTime.of(11, 0), LocalTime.of(14, 0),
            LocalTime.of(15, 0), LocalTime.of(16, 0)
    };

    @Bean
    public CommandLineRunner seedData(BranchRepository branchRepository,
                                      ServiceRepository serviceRepository,
                                      AppointmentRepository appointmentRepository,
                                      UserRefRepository userRefRepository) {
        return args -> {
            if (branchRepository.count() > 0) {
                log.info("Branches already seeded, skipping");
            } else {
                List<Branch> branches = List.of(
                        createBranch("tunis_central", "Tunis - Siège Central", "Avenue Habib Bourguiba, Tunis"),
                        createBranch("lac", "Les Berges du Lac", "Les Berges du Lac, Tunis"),
                        createBranch("sousse", "Sousse - Khezama", "Avenue de la République, Sousse"),
                        createBranch("sfax", "Sfax - Centre", "Centre Ville, Sfax")
                );
                branchRepository.saveAll(branches);
                log.info("Seeded {} branches", branches.size());
            }

            if (serviceRepository.count() > 0) {
                log.info("Services already seeded, skipping");
            } else {
                List<Service> services = List.of(
                        createService("general", "General Inquiry"),
                        createService("credit", "Credit & Loans"),
                        createService("saving", "Saving & Investment"),
                        createService("account", "Account Management")
                );
                serviceRepository.saveAll(services);
                log.info("Seeded {} services", services.size());
            }

            if (appointmentRepository.count() > 0) {
                log.info("Appointments already seeded, skipping");
                return;
            }

            List<Long> userIds = userRefRepository.findAll().stream()
                    .map(u -> u.getId())
                    .toList();
            if (userIds.isEmpty()) {
                log.warn("No users in DB (tij-auth seed may not have run). Skipping appointment seed.");
                return;
            }

            List<Branch> branches = branchRepository.findAll();
            List<Service> services = serviceRepository.findAll();
            if (branches.isEmpty() || services.isEmpty()) {
                log.warn("Branches or services missing. Skipping appointment seed.");
                return;
            }

            Random rnd = new Random(42);
            LocalDate base = LocalDate.now();
            for (int i = 0; i < 10; i++) {
                Long userId = userIds.get(rnd.nextInt(userIds.size()));
                Service service = services.get(rnd.nextInt(services.size()));
                Branch branch = branches.get(rnd.nextInt(branches.size()));
                int dayOffset = rnd.nextInt(60) - 20;
                LocalDate date = base.plusDays(dayOffset);
                LocalTime time = TIMES[rnd.nextInt(TIMES.length)];
                String status = STATUSES[rnd.nextInt(STATUSES.length)];
                Appointment a = createAppointment(userId, service, branch, date, time, status);
                appointmentRepository.save(a);
            }
            log.info("Seeded 10 appointments for current users (randomly linked)");
        };
    }

    private Branch createBranch(String code, String name, String address) {
        Branch b = new Branch();
        b.setCode(code);
        b.setName(name);
        b.setAddress(address);
        return b;
    }

    private Service createService(String key, String name) {
        Service s = new Service();
        s.setKey(key);
        s.setName(name);
        return s;
    }

    private Appointment createAppointment(Long userId, Service service, Branch branch,
                                         LocalDate date, LocalTime time, String status) {
        Appointment a = new Appointment();
        a.setUserId(userId);
        a.setService(service);
        a.setBranch(branch);
        a.setDate(date);
        a.setTime(time);
        a.setStatus(status);
        return a;
    }
}

