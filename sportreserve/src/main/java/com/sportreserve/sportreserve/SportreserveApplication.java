package com.sportreserve.sportreserve;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.boot.autoconfigure.domain.EntityScan;

@SpringBootApplication
@EnableJpaRepositories(basePackages = "com.sportreserve.sportreserve.repository")
@EntityScan(basePackages = "com.sportreserve.sportreserve.model")
public class SportreserveApplication {
	public static void main(String[] args) {
		SpringApplication.run(SportreserveApplication.class, args);
		System.out.println("========================================");
		System.out.println(" SportReserve iniciado correctamente!");
		System.out.println(" Accede a: http://localhost:8080");
		System.out.println("========================================");
	}
}
