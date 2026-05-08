package com.sportreserve.sportreserve.controller;

import com.sportreserve.sportreserve.model.Reserva;
import com.sportreserve.sportreserve.model.Usuario;
import com.sportreserve.sportreserve.service.ReservaService;
import com.sportreserve.sportreserve.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reservas")
@CrossOrigin(origins = "*")
public class ReservaController {

    @Autowired
    private ReservaService reservaService;

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping
    public ResponseEntity<?> crearReserva(@RequestBody Map<String, Object> request) {
        try {
            String dni = (String) request.get("dni");
            Long canchaId = Long.valueOf(request.get("canchaId").toString());
            LocalDate fecha = LocalDate.parse((String) request.get("fecha"));
            LocalTime horaInicio = LocalTime.parse((String) request.get("hora"));
            int horas = Integer.parseInt(request.get("horas").toString());

            Usuario usuario = usuarioService.findByDni(dni)
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

            Reserva reserva = reservaService.crearReserva(usuario, canchaId, fecha, horaInicio, horas);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Reserva creada exitosamente");
            response.put("reservaId", reserva.getId());
            response.put("montoTotal", reserva.getMontoTotal());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/usuario/{dni}")
    public ResponseEntity<?> getReservasByUsuario(@PathVariable String dni) {
        var usuario = usuarioService.findByDni(dni);
        if (usuario.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(reservaService.getReservasByUsuario(usuario.get()));
    }

    @GetMapping
    public List<Reserva> getAllReservas() {
        return reservaService.getAllReservas();
    }

    @PutMapping("/{id}/confirmar")
    public ResponseEntity<?> confirmarReserva(@PathVariable Long id) {
        try {
            Reserva reserva = reservaService.confirmarReserva(id);
            return ResponseEntity.ok(Map.of("message", "Reserva confirmada", "reserva", reserva));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}