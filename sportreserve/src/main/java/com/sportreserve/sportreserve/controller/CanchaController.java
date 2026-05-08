package com.sportreserve.sportreserve.controller;

import com.sportreserve.sportreserve.model.Cancha;
import com.sportreserve.sportreserve.repository.CanchaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/canchas")
@CrossOrigin(origins = "*")
public class CanchaController {

    @Autowired
    private CanchaRepository canchaRepository;

    @GetMapping
    public List<Cancha> getAllCanchas() {
        return canchaRepository.findByActivoTrue();
    }

    @GetMapping("/disponibles")
    public List<Cancha> getCanchasDisponibles() {
        return canchaRepository.findByDisponibilidadTrue();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Cancha> getCanchaById(@PathVariable Long id) {
        return canchaRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Cancha createCancha(@RequestBody Cancha cancha) {
        return canchaRepository.save(cancha);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Cancha> updateCancha(@PathVariable Long id, @RequestBody Cancha canchaDetails) {
        return canchaRepository.findById(id)
                .map(cancha -> {
                    cancha.setNombre(canchaDetails.getNombre());
                    cancha.setTipo(canchaDetails.getTipo());
                    cancha.setDescripcion(canchaDetails.getDescripcion());
                    cancha.setPrecioHora(canchaDetails.getPrecioHora());
                    cancha.setDisponibilidad(canchaDetails.getDisponibilidad());
                    return ResponseEntity.ok(canchaRepository.save(cancha));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}