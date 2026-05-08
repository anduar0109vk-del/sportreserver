package com.sportreserve.sportreserve.service;

import com.sportreserve.sportreserve.model.Reserva;
import com.sportreserve.sportreserve.model.Cancha;
import com.sportreserve.sportreserve.model.Usuario;
import com.sportreserve.sportreserve.repository.ReservaRepository;
import com.sportreserve.sportreserve.repository.CanchaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalTime;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class ReservaService {

    @Autowired
    private ReservaRepository reservaRepository;

    @Autowired
    private CanchaRepository canchaRepository;

    public Reserva crearReserva(Usuario usuario, Long canchaId, LocalDate fecha,
                                LocalTime horaInicio, int horas) {
        Cancha cancha = canchaRepository.findById(canchaId)
                .orElseThrow(() -> new RuntimeException("Cancha no encontrada"));

        LocalTime horaFin = horaInicio.plusHours(horas);

        List<Reserva> conflictos = reservaRepository.findReservasConflictivas(
                canchaId, fecha, horaInicio, horaFin);

        if (!conflictos.isEmpty()) {
            throw new RuntimeException("La cancha no está disponible en ese horario");
        }

        Reserva reserva = new Reserva();
        reserva.setUsuario(usuario);
        reserva.setCancha(cancha);
        reserva.setFechaReserva(fecha);
        reserva.setHoraInicio(horaInicio);
        reserva.setHoraFin(horaFin);
        reserva.setDuracionHoras(horas);
        reserva.setMontoTotal(cancha.getPrecioHora().multiply(new BigDecimal(horas)));
        reserva.setEstado(Reserva.EstadoReserva.PENDIENTE);

        return reservaRepository.save(reserva);
    }

    public List<Reserva> getReservasByUsuario(Usuario usuario) {
        return reservaRepository.findByUsuario(usuario);
    }

    public List<Reserva> getAllReservas() {
        return reservaRepository.findAll();
    }

    public Reserva confirmarReserva(Long reservaId) {
        Reserva reserva = reservaRepository.findById(reservaId)
                .orElseThrow(() -> new RuntimeException("Reserva no encontrada"));
        reserva.setEstado(Reserva.EstadoReserva.CONFIRMADA);
        return reservaRepository.save(reserva);
    }

    public Optional<Reserva> getReservaById(Long reservaId) {
        return reservaRepository.findById(reservaId);
    }
}