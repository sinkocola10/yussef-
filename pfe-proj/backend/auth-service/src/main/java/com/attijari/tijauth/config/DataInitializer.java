package com.attijari.tijauth.config;

import com.attijari.tijauth.entity.AdminRole;
import com.attijari.tijauth.entity.Agency;
import com.attijari.tijauth.entity.Role;
import com.attijari.tijauth.entity.User;
import com.attijari.tijauth.repository.AgencyRepository;
import com.attijari.tijauth.repository.RoleRepository;
import com.attijari.tijauth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private static final List<AgencySeed> AGENCY_SEEDS = List.of(
            new AgencySeed("AG-TUN-01", "Agence Tunis Centre", "11", "Avenue Habib Bourguiba, Tunis"),
            new AgencySeed("AG-ARI-01", "Agence Ariana", "12", "Avenue de la République, Ariana"),
            new AgencySeed("AG-SOU-01", "Agence Sousse Médina", "51", "Rue de la Kasbah, Sousse"),
            new AgencySeed("AG-SFA-01", "Agence Sfax Centre", "61", "Avenue Habib Thameur, Sfax"),
            new AgencySeed("AG-NAB-01", "Agence Nabeul", "21", "Avenue 7 Novembre, Nabeul"),
            new AgencySeed("AG-BEN-01", "Agence Ben Arous", "13", "Route de Rades, Ben Arous")
    );

    @Bean
    @Order(1)
    public CommandLineRunner seedAgencies(AgencyRepository agencyRepository) {
        return args -> {
            for (AgencySeed s : AGENCY_SEEDS) {
                agencyRepository.findByCode(s.code).ifPresentOrElse(
                        a -> log.debug("Agency already exists: {}", s.code),
                        () -> {
                            Agency a = new Agency();
                            a.setCode(s.code);
                            a.setName(s.name);
                            a.setGovernorateCode(s.governorateCode);
                            a.setAddress(s.address);
                            agencyRepository.save(a);
                            log.info("Seeded agency: {} - {}", s.code, s.name);
                        }
                );
            }
        };
    }

    @Bean
    @Order(2)
    public CommandLineRunner seedRoles(RoleRepository roleRepository) {
        return args -> {
            // Seed all admin roles + USER role
            String[] allRoles = {"USER", "SUPER_ADMIN", "CHEF_AGENCE", "CHARGE", "FRONT_OFFICE"};
            for (String roleName : allRoles) {
                if (!roleRepository.existsByName(roleName)) {
                    roleRepository.save(new Role(roleName));
                    log.info("Seeded role: {}", roleName);
                } else {
                    log.debug("Role already exists: {}", roleName);
                }
            }
        };
    }

    @Bean
    @Order(3)
    public CommandLineRunner seedUsers(UserRepository userRepository, AgencyRepository agencyRepository,
                                       RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            Agency agencyTunis = agencyRepository.findByCode("AG-TUN-01").orElse(null);
            Agency agencyAriana = agencyRepository.findByCode("AG-ARI-01").orElse(null);
            Agency agencySousse = agencyRepository.findByCode("AG-SOU-01").orElse(null);
            Agency agencySfax = agencyRepository.findByCode("AG-SFA-01").orElse(null);
            Agency agencyNabeul = agencyRepository.findByCode("AG-NAB-01").orElse(null);
            Agency agencyBenArous = agencyRepository.findByCode("AG-BEN-01").orElse(null);

            Role userRole = roleRepository.findByName("USER").orElse(null);
            Role superAdminRole = roleRepository.findByName("SUPER_ADMIN").orElse(null);
            Role chefAgenceRole = roleRepository.findByName("CHEF_AGENCE").orElse(null);
            Role chargeRole = roleRepository.findByName("CHARGE").orElse(null);
            Role frontOfficeRole = roleRepository.findByName("FRONT_OFFICE").orElse(null);

            // --- Super Admin (migrate from "ADMIN" to "SUPER_ADMIN") ---
            userRepository.findByAuthenticator("1000").ifPresentOrElse(
                    admin -> {
                        if ("ADMIN".equals(admin.getRole())) {
                            admin.setRole("SUPER_ADMIN");
                            admin.setRoleEntity(superAdminRole);
                            userRepository.save(admin);
                            log.info("Migrated admin 1000 from ADMIN to SUPER_ADMIN");
                        } else if (admin.getRoleEntity() == null && superAdminRole != null) {
                            admin.setRoleEntity(superAdminRole);
                            userRepository.save(admin);
                            log.info("Linked admin 1000 to role entity SUPER_ADMIN");
                        } else {
                            log.info("Admin already seeded (authenticator 1000) - skipping overwrite");
                        }
                    },
                    () -> {
                        User admin = new User();
                        admin.setAuthenticator("1000");
                        admin.setPasswordHash(passwordEncoder.encode("123456"));
                        admin.setRole("SUPER_ADMIN");
                        admin.setRoleEntity(superAdminRole);
                        admin.setFirstName("Admin");
                        admin.setLastName("Attijari");
                        admin.setEmail("admin@attijari.local");
                        admin.setPhone("+212600000001");
                        admin.setAddress("Casablanca, Morocco");
                        admin.setMasterAgency(agencyTunis);
                        userRepository.save(admin);
                        log.info("Seeded super admin account: authenticator 1000 / password 123456 (role: SUPER_ADMIN)");
                    }
            );

            // --- Regular Users ---
            userRepository.findByAuthenticator("1001").ifPresentOrElse(
                    u -> {
                        if (u.getRoleEntity() == null && userRole != null) {
                            u.setRoleEntity(userRole);
                            userRepository.save(u);
                        }
                        log.info("User already seeded (authenticator 1001) - skipping overwrite");
                    },
                    () -> {
                        User user = new User();
                        user.setAuthenticator("1001");
                        user.setPasswordHash(passwordEncoder.encode("123456"));
                        user.setRole("USER");
                        user.setRoleEntity(userRole);
                        user.setFirstName("John");
                        user.setLastName("Doe");
                        user.setEmail("john.doe@example.com");
                        user.setPhone("+212600000002");
                        user.setAddress("Rabat, Morocco");
                        user.setMasterAgency(agencyAriana);
                        userRepository.save(user);
                        log.info("Seeded user account: authenticator 1001 / password 123456 (role: USER)");
                    }
            );
            userRepository.findByAuthenticator("1002").ifPresentOrElse(
                    u -> {
                        if (u.getRoleEntity() == null && userRole != null) {
                            u.setRoleEntity(userRole);
                            userRepository.save(u);
                        }
                        log.info("User already seeded (authenticator 1002) - skipping overwrite");
                    },
                    () -> {
                        User user = new User();
                        user.setAuthenticator("1002");
                        user.setPasswordHash(passwordEncoder.encode("123456"));
                        user.setRole("USER");
                        user.setRoleEntity(userRole);
                        user.setFirstName("Bella");
                        user.setLastName("Baxter");
                        user.setEmail("bella.baxter@example.com");
                        user.setPhone("+12345678900");
                        user.setAddress("Tunis, Tunisia");
                        user.setMasterAgency(agencySousse);
                        userRepository.save(user);
                        log.info("Seeded user account: authenticator 1002 / password 123456 (role: USER)");
                    }
            );

            // --- Seed Worker accounts for each admin role ---
            seedWorker(userRepository, passwordEncoder, "2000", "Chef", "Agence",
                    "chef@attijari.local", "+212600002000", "CHEF_AGENCE", chefAgenceRole, agencyTunis);
            seedWorker(userRepository, passwordEncoder, "2001", "Ahmed", "Chargé",
                    "charge@attijari.local", "+212600002001", "CHARGE", chargeRole, agencyAriana);
            seedWorker(userRepository, passwordEncoder, "2002", "Fatima", "Accueil",
                    "frontoffice@attijari.local", "+212600002002", "FRONT_OFFICE", frontOfficeRole, agencySousse);

            // Ensure all existing users have email and phone (placeholder if missing);
            // assign an agency to users that don't have one yet (round-robin over seeded agencies)
            List<Agency> agenciesForAssignment = List.of(agencyTunis, agencyAriana, agencySousse, agencySfax, agencyNabeul, agencyBenArous).stream()
                    .filter(a -> a != null).toList();
            final int[] index = { 0 };
            userRepository.findAll().forEach(u -> {
                boolean changed = false;
                if (u.getEmail() == null || u.getEmail().isBlank()) {
                    u.setEmail("user" + u.getAuthenticator() + "@attijari.local");
                    changed = true;
                }
                if (u.getPhone() == null || u.getPhone().isBlank()) {
                    u.setPhone("+2126" + u.getAuthenticator());
                    changed = true;
                }
                if (u.getMasterAgency() == null && !agenciesForAssignment.isEmpty()) {
                    u.setMasterAgency(agenciesForAssignment.get(index[0] % agenciesForAssignment.size()));
                    index[0]++;
                    changed = true;
                }
                // Link roleEntity if missing
                if (u.getRoleEntity() == null && u.getRole() != null) {
                    roleRepository.findByName(u.getRole()).ifPresent(r -> {
                        u.setRoleEntity(r);
                    });
                    changed = true;
                }
                if (changed) {
                    userRepository.save(u);
                    log.info("Updated user {} with email, phone and/or agency", u.getAuthenticator());
                }
            });
        };
    }

    private void seedWorker(UserRepository userRepository, PasswordEncoder passwordEncoder,
                            String authenticator, String firstName, String lastName,
                            String email, String phone, String roleName, Role roleEntity, Agency agency) {
        userRepository.findByAuthenticator(authenticator).ifPresentOrElse(
                u -> {
                    boolean changed = false;
                    if (roleEntity != null && u.getRoleEntity() == null) {
                        u.setRoleEntity(roleEntity);
                        changed = true;
                    }
                    if (!roleName.equals(u.getRole())) {
                        u.setRole(roleName);
                        changed = true;
                    }
                    if (changed) userRepository.save(u);
                    log.info("Worker already seeded (authenticator {}) - skipping overwrite", authenticator);
                },
                () -> {
                    User worker = new User();
                    worker.setAuthenticator(authenticator);
                    worker.setPasswordHash(passwordEncoder.encode("123456"));
                    worker.setRole(roleName);
                    worker.setRoleEntity(roleEntity);
                    worker.setFirstName(firstName);
                    worker.setLastName(lastName);
                    worker.setEmail(email);
                    worker.setPhone(phone);
                    worker.setMasterAgency(agency);
                    userRepository.save(worker);
                    log.info("Seeded worker: authenticator {} / password 123456 (role: {})", authenticator, roleName);
                }
        );
    }

    private record AgencySeed(String code, String name, String governorateCode, String address) {}
}
