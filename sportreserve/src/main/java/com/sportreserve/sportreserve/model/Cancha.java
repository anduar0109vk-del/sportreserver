package com.sportreserve.sportreserve.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "canchas")
@Data
public class Cancha {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    @Column(nullable = false)
    private String tipo;

    @Column(length = 500)
    private String descripcion;

    @Column(name = "precio_hora", nullable = false)
    private BigDecimal precioHora;

    @Column(name = "imagen_url")
    private String imagenUrl;

    private Boolean disponibilidad = true;
    private Boolean activo = true;
}