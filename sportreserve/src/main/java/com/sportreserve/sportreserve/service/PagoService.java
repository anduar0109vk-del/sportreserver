package com.sportreserve.sportreserve.service;

import com.sportreserve.sportreserve.model.Pago;
import com.sportreserve.sportreserve.model.Reserva;
import com.sportreserve.sportreserve.repository.PagoRepository;
import com.sportreserve.sportreserve.repository.ReservaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class PagoService {

    @Autowired
    private PagoRepository pagoRepository;

    @Autowired
    private ReservaRepository reservaRepository;

    @Transactional
    public Pago crearPago(Long reservaId, String metodoPago) {
        Reserva reserva = reservaRepository.findById(reservaId)
                .orElseThrow(() -> new RuntimeException("Reserva no encontrada con id: " + reservaId));

        Optional<Pago> pagoExistente = pagoRepository.findByReserva(reserva);
        if (pagoExistente.isPresent()) {
            throw new RuntimeException("Ya existe un pago para esta reserva");
        }

        Pago pago = new Pago();
        pago.setReserva(reserva);
        pago.setMonto(reserva.getMontoTotal());
        pago.setMetodoPago(metodoPago);
        pago.setEstado(Pago.EstadoPago.PENDIENTE);
        pago.setNumeroComprobante(generarNumeroComprobante());
        pago.setFechaPago(LocalDateTime.now());

        return pagoRepository.save(pago);
    }

    @Transactional
    public Pago procesarPago(Long pagoId) {
        Pago pago = pagoRepository.findById(pagoId)
                .orElseThrow(() -> new RuntimeException("Pago no encontrado con id: " + pagoId));

        boolean pagoExitoso = simularProcesamientoPago();

        if (pagoExitoso) {
            pago.setEstado(Pago.EstadoPago.COMPLETADO);
            Reserva reserva = pago.getReserva();
            reserva.setEstado(Reserva.EstadoReserva.CONFIRMADA);
            reservaRepository.save(reserva);
        } else {
            pago.setEstado(Pago.EstadoPago.FALLIDO);
        }

        return pagoRepository.save(pago);
    }

    private boolean simularProcesamientoPago() {
        return Math.random() < 0.95;
    }

    @Transactional
    public Pago confirmarPago(Long pagoId) {
        Pago pago = pagoRepository.findById(pagoId)
                .orElseThrow(() -> new RuntimeException("Pago no encontrado"));

        pago.setEstado(Pago.EstadoPago.COMPLETADO);

        Reserva reserva = pago.getReserva();
        reserva.setEstado(Reserva.EstadoReserva.CONFIRMADA);
        reservaRepository.save(reserva);

        return pagoRepository.save(pago);
    }

    public Optional<Pago> getPagoById(Long id) {
        return pagoRepository.findById(id);
    }

    public Optional<Pago> getPagoByReserva(Reserva reserva) {
        return pagoRepository.findByReserva(reserva);
    }

    public Optional<Pago> getPagoByComprobante(String numeroComprobante) {
        return pagoRepository.findByNumeroComprobante(numeroComprobante);
    }

    public List<Pago> getAllPagos() {
        return pagoRepository.findAll();
    }

    public List<Pago> getPagosCompletados() {
        return pagoRepository.findByEstado(Pago.EstadoPago.COMPLETADO);
    }

    public List<Pago> getPagosPendientes() {
        return pagoRepository.findByEstado(Pago.EstadoPago.PENDIENTE);
    }

    public BigDecimal calcularIngresosTotales() {
        return pagoRepository.findByEstado(Pago.EstadoPago.COMPLETADO)
                .stream()
                .map(Pago::getMonto)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private String generarNumeroComprobante() {
        return "SPORT-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    @Transactional
    public Pago cancelarPago(Long pagoId) {
        Pago pago = pagoRepository.findById(pagoId)
                .orElseThrow(() -> new RuntimeException("Pago no encontrado"));

        if (pago.getEstado() == Pago.EstadoPago.COMPLETADO) {
            throw new RuntimeException("No se puede cancelar un pago ya completado");
        }

        pago.setEstado(Pago.EstadoPago.FALLIDO);
        return pagoRepository.save(pago);
    }

    @Transactional
    public Pago reembolsarPago(Long pagoId) {
        Pago pago = pagoRepository.findById(pagoId)
                .orElseThrow(() -> new RuntimeException("Pago no encontrado"));

        if (pago.getEstado() != Pago.EstadoPago.COMPLETADO) {
            throw new RuntimeException("Solo se pueden reembolsar pagos completados");
        }

        pago.setEstado(Pago.EstadoPago.FALLIDO);

        Reserva reserva = pago.getReserva();
        reserva.setEstado(Reserva.EstadoReserva.CANCELADA);
        reservaRepository.save(reserva);

        return pagoRepository.save(pago);
    }
}