package com.sportreserve.sportreserve.model;

import jakarta.persistence.*;
import lombok.Data;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;
import java.time.LocalDate;

@Entity
@Table(name = "usuarios")
@Data
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, length = 8, nullable = false)
    private String dni;

    @Column(nullable = false)
    private String nombres;

    @Column(nullable = false)
    private String apellidos;

    @Column(unique = true, nullable = false)
    private String email;

    @JsonIgnore
    private String password;

    private String telefono;
    private LocalDate fechaNacimiento;

    @Enumerated(EnumType.STRING)
    private Rol rol = Rol.CLIENTE;

    private Boolean activo = true;
    private LocalDateTime fechaRegistro = LocalDateTime.now();

    public enum Rol {
        ADMIN, CLIENTE
    }
}
