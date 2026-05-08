package com.sportreserve.sportreserve.repository;

import com.sportreserve.sportreserve.model.Pago;
import com.sportreserve.sportreserve.model.Reserva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PagoRepository extends JpaRepository<Pago, Long> {
    Optional<Pago> findByReserva(Reserva reserva);
    Optional<Pago> findByNumeroComprobante(String numeroComprobante);
    List<Pago> findByEstado(Pago.EstadoPago estadoPago);
    List<Pago> findByEstadoAndFechaPagoBetween(Pago.EstadoPago estado, LocalDateTime inicio, LocalDateTime fin);
}