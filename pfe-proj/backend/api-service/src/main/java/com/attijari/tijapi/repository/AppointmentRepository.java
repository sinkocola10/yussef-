package com.attijari.tijapi.repository;

import com.attijari.tijapi.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByUserIdOrderByDateDescTimeDesc(Long userId);

    /** All appointments, latest first (by date then time). */
    List<Appointment> findAllByOrderByDateDescTimeDesc();
}
