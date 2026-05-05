package com.attijari.tijsavings;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class TijSavingsApplication {

    public static void main(String[] args) {
        SpringApplication.run(TijSavingsApplication.class, args);
    }
}
