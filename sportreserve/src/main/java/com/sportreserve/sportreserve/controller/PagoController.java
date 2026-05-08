package com.sportreserve.sportreserve.controller;

import com.sportreserve.sportreserve.model.Pago;
import com.sportreserve.sportreserve.service.PagoService;
import com.sportreserve.sportreserve.service.ReservaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pagos")
@CrossOrigin(origins = "*")
public class PagoController {

    @Autowired
    private PagoService pagoService;

    @Autowired
    private ReservaService reservaService;

    // Crear un nuevo pago
    @PostMapping("/crear")
    public ResponseEntity<?> crearPago(@RequestBody Map<String, Object> request) {
        try {
            Long reservaId = Long.valueOf(request.get("reservaId").toString());
            String metodoPago = (String) request.get("metodoPago");

            Pago pago = pagoService.crearPago(reservaId, metodoPago);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Pago creado exitosamente");
            response.put("pago", pago);
            response.put("pagoId", pago.getId());
            response.put("numeroComprobante", pago.getNumeroComprobante());
            response.put("monto", pago.getMonto());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Procesar pago
    @PostMapping("/procesar/{pagoId}")
    public ResponseEntity<?> procesarPago(@PathVariable Long pagoId) {
        try {
            Pago pago = pagoService.procesarPago(pagoId);

            Map<String, Object> response = new HashMap<>();
            response.put("message", pago.getEstado() == Pago.EstadoPago.COMPLETADO ?
                    "Pago procesado exitosamente" : "El pago falló, intenta nuevamente");
            response.put("estado", pago.getEstado());
            response.put("pago", pago);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Confirmar pago (para métodos offline)
    @PutMapping("/confirmar/{pagoId}")
    public ResponseEntity<?> confirmarPago(@PathVariable Long pagoId) {
        try {
            Pago pago = pagoService.confirmarPago(pagoId);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Pago confirmado exitosamente");
            response.put("pago", pago);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Obtener pago por ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getPagoById(@PathVariable Long id) {
        var pago = pagoService.getPagoById(id);
        if (pago.isPresent()) {
            return ResponseEntity.ok(pago.get());
        }
        return ResponseEntity.notFound().build();
    }

    // Obtener pago por reserva
    @GetMapping("/reserva/{reservaId}")
    public ResponseEntity<?> getPagoByReserva(@PathVariable Long reservaId) {
        try {
            var reserva = reservaService.getReservaById(reservaId);
            if (reserva.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            var pago = pagoService.getPagoByReserva(reserva.get());
            if (pago.isPresent()) {
                return ResponseEntity.ok(pago.get());
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Obtener todos los pagos
    @GetMapping
    public List<Pago> getAllPagos() {
        return pagoService.getAllPagos();
    }

    // Obtener pagos completados
    @GetMapping("/completados")
    public List<Pago> getPagosCompletados() {
        return pagoService.getPagosCompletados();
    }

    // Obtener pagos pendientes
    @GetMapping("/pendientes")
    public List<Pago> getPagosPendientes() {
        return pagoService.getPagosPendientes();
    }

    // Obtener total de ingresos
    @GetMapping("/ingresos/total")
    public ResponseEntity<?> getIngresosTotales() {
        BigDecimal total = pagoService.calcularIngresosTotales();
        Map<String, Object> response = new HashMap<>();
        response.put("totalIngresos", total);
        response.put("moneda", "Soles");
        return ResponseEntity.ok(response);
    }

    // Cancelar pago
    @PutMapping("/cancelar/{pagoId}")
    public ResponseEntity<?> cancelarPago(@PathVariable Long pagoId) {
        try {
            Pago pago = pagoService.cancelarPago(pagoId);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Pago cancelado");
            response.put("pago", pago);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Reembolsar pago
    @PostMapping("/reembolsar/{pagoId}")
    public ResponseEntity<?> reembolsarPago(@PathVariable Long pagoId) {
        try {
            Pago pago = pagoService.reembolsarPago(pagoId);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Pago reembolsado exitosamente");
            response.put("pago", pago);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Webhook para notificaciones de pago (para pasarelas externas)
    @PostMapping("/webhook")
    public ResponseEntity<?> webhookPago(@RequestBody Map<String, Object> webhookData) {
        System.out.println("Webhook recibido: " + webhookData);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Webhook procesado");
        response.put("status", "ok");

        return ResponseEntity.ok(response);
    }
}