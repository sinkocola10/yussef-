package com.attijari.tijapi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class TijApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(TijApiApplication.class, args);
    }
}
