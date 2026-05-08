package com.sportreserve.sportreserve.controller;

import com.sportreserve.sportreserve.service.ReniecService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/reniec")
@CrossOrigin(origins = "*")
public class ReniecController {

    @Autowired
    private ReniecService reniecService;

    @GetMapping("/dni/{dni}")
    public ResponseEntity<?> getDatosDNI(@PathVariable String dni) {
        if (dni == null || dni.length() != 8) {
            return ResponseEntity.badRequest().body(Map.of("error", "DNI inválido"));
        }

        Map<String, String> datos = reniecService.consultarDNI(dni);
        if (datos != null) {
            return ResponseEntity.ok(datos);
        }
        return ResponseEntity.notFound().build();
    }
}