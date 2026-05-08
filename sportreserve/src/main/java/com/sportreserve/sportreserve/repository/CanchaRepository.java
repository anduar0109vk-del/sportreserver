package com.sportreserve.sportreserve.repository;

import com.sportreserve.sportreserve.model.Cancha;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CanchaRepository extends JpaRepository<Cancha, Long> {
    List<Cancha> findByDisponibilidadTrue();
    List<Cancha> findByActivoTrue();
    List<Cancha> findByTipo(String tipo);
    List<Cancha> findByNombreContainingIgnoreCase(String nombre);
}