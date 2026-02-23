package com.mockevaluation.system.controller;

import com.mockevaluation.system.entity.User;
import com.mockevaluation.system.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public ResponseEntity<User> createUser(@RequestBody User user) {
        return ResponseEntity.ok(userService.createUser(user));
    }

    @PostMapping("/register-admin")
    public ResponseEntity<?> registerAdmin(@RequestBody User user) {
        // In a real application, verify a secret token here
        user.setRole(User.Role.ADMIN);
        return ResponseEntity.ok(userService.createUser(user));
    }

    @PostMapping("/login") // Simple login for now
    public ResponseEntity<?> login(@RequestBody User loginRequest) {
        User user = userService.validateUser(loginRequest.getEmail(), loginRequest.getPassword());
        if (user != null) {
            if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.EVALUATOR) {
                return ResponseEntity.ok(user);
            } else {
                return ResponseEntity.status(403).body("Access Denied: Admins and Evaluators only.");
            }
        }
        return ResponseEntity.status(401).body("Invalid credentials");
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }
}
