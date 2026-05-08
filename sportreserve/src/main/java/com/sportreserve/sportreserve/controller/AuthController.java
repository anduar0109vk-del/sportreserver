package com.sportreserve.sportreserve.controller;

import com.sportreserve.sportreserve.model.Usuario;
import com.sportreserve.sportreserve.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Usuario usuario) {
        try {
            if (usuarioService.existsByDni(usuario.getDni())) {
                return ResponseEntity.badRequest().body(Map.of("error", "DNI ya registrado"));
            }
            if (usuarioService.existsByEmail(usuario.getEmail())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email ya registrado"));
            }

            Usuario nuevoUsuario = usuarioService.registrarUsuario(usuario);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Usuario registrado exitosamente");
            response.put("usuario", Map.of(
                    "id", nuevoUsuario.getId(),
                    "nombres", nuevoUsuario.getNombres(),
                    "email", nuevoUsuario.getEmail()
            ));
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        var usuarioOpt = usuarioService.authenticate(email, password);
        if (usuarioOpt.isPresent()) {
            Usuario usuario = usuarioOpt.get();
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Login exitoso");
            response.put("usuario", Map.of(
                    "id", usuario.getId(),
                    "nombres", usuario.getNombres(),
                    "email", usuario.getEmail(),
                    "rol", usuario.getRol()
            ));
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.status(401).body(Map.of("error", "Credenciales inválidas"));
    }
}