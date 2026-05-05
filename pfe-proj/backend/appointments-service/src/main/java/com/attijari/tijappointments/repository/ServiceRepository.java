package com.attijari.tijappointments.repository;

import com.attijari.tijappointments.entity.Service;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ServiceRepository extends JpaRepository<Service, Long> {

    Optional<Service> findByKey(String key);
}

