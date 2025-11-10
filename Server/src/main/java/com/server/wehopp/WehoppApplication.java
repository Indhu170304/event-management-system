package com.server.wehopp;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;
	
@SpringBootApplication
@EnableScheduling
public class WehoppApplication {

	public static void main(String[] args) {
		SpringApplication.run(WehoppApplication.class, args);
		System.out.println("WeHopp Application Started Successfully!");
	}

}
