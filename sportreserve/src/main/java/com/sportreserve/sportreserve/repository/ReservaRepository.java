package com.sportreserve.sportreserve.repository;

import com.sportreserve.sportreserve.model.Reserva;
import com.sportreserve.sportreserve.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface ReservaRepository extends JpaRepository<Reserva, Long> {
    List<Reserva> findByUsuario(Usuario usuario);
    List<Reserva> findByEstado(Reserva.EstadoReserva estado);

    @Query("SELECT r FROM Reserva r WHERE r.cancha.id = :canchaId AND r.fechaReserva = :fecha " +
            "AND ((r.horaInicio BETWEEN :horaInicio AND :horaFin) OR (r.horaFin BETWEEN :horaInicio AND :horaFin))")
    List<Reserva> findReservasConflictivas(@Param("canchaId") Long canchaId,
                                           @Param("fecha") LocalDate fecha,
                                           @Param("horaInicio") LocalTime horaInicio,
                                           @Param("horaFin") LocalTime horaFin);
}