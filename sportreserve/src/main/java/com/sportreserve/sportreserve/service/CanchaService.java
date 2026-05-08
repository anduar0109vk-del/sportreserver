package com.sportreserve.sportreserve.service;

import com.sportreserve.sportreserve.model.Cancha;
import com.sportreserve.sportreserve.repository.CanchaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class CanchaService {

    @Autowired
    private CanchaRepository canchaRepository;

    public List<Cancha> getAllCanchas() {
        return canchaRepository.findByActivoTrue();
    }

    public List<Cancha> getCanchasDisponibles() {
        return canchaRepository.findByDisponibilidadTrue();
    }

    public Optional<Cancha> getCanchaById(Long id) {
        return canchaRepository.findById(id);
    }

    public List<Cancha> getCanchasByTipo(String tipo) {
        return canchaRepository.findByTipo(tipo);
    }

    public Cancha crearCancha(Cancha cancha) {
        cancha.setActivo(true);
        cancha.setDisponibilidad(true);
        return canchaRepository.save(cancha);
    }

    public Cancha actualizarCancha(Long id, Cancha canchaDetails) {
        Cancha cancha = canchaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cancha no encontrada con id: " + id));

        cancha.setNombre(canchaDetails.getNombre());
        cancha.setTipo(canchaDetails.getTipo());
        cancha.setDescripcion(canchaDetails.getDescripcion());
        cancha.setPrecioHora(canchaDetails.getPrecioHora());
        cancha.setImagenUrl(canchaDetails.getImagenUrl());
        cancha.setDisponibilidad(canchaDetails.getDisponibilidad());

        return canchaRepository.save(cancha);
    }

    public Cancha actualizarPrecio(Long id, BigDecimal nuevoPrecio) {
        Cancha cancha = canchaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cancha no encontrada"));
        cancha.setPrecioHora(nuevoPrecio);
        return canchaRepository.save(cancha);
    }

    public Cancha cambiarDisponibilidad(Long id, boolean disponible) {
        Cancha cancha = canchaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cancha no encontrada"));
        cancha.setDisponibilidad(disponible);
        return canchaRepository.save(cancha);
    }

    public void eliminarCancha(Long id) {
        Cancha cancha = canchaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cancha no encontrada"));
        cancha.setActivo(false);
        canchaRepository.save(cancha);
    }

    public void eliminarCanchaPermanente(Long id) {
        canchaRepository.deleteById(id);
    }

    public long countCanchasActivas() {
        return canchaRepository.count();
    }

    public List<Cancha> buscarPorNombre(String nombre) {
        return canchaRepository.findByNombreContainingIgnoreCase(nombre);
    }
}