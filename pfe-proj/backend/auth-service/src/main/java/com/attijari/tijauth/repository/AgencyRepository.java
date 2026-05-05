package com.attijari.tijauth.repository;

import com.attijari.tijauth.entity.Agency;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AgencyRepository extends JpaRepository<Agency, Long> {

    java.util.Optional<Agency> findByCode(String code);
}
