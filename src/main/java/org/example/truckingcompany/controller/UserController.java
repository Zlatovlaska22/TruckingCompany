package org.example.truckingcompany.controller;

import org.example.truckingcompany.model.Role;
import org.example.truckingcompany.model.User;
import org.example.truckingcompany.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:3001")
@RequestMapping("/admin/clients")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/list")
    public Page<User> getClientList(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "") String name,
            @RequestParam(defaultValue = "") String email,
            @RequestParam(required = false) String role
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        return userService.getUsersWithFilters(name, email, role, pageable);
    }

    @PostMapping("/change-role")
    public ResponseEntity<?> changeRole(@RequestBody Map<String, String> payload) {
        try {
            Long clientId = Long.valueOf(payload.get("clientId"));
            Role newRole = Role.valueOf(payload.get("newRole"));
            userService.updateUserRole(clientId, newRole);
            return ResponseEntity.ok("Роль обновлена");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Ошибка: " + e.getMessage());
        }
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Long>> getDashboard() {
        long totalUsers = userService.getTotalUsers(); // Получаем общее количество пользователей
        Map<String, Long> response = Map.of("totalUsers", totalUsers); // Строим карту с данными
        return ResponseEntity.ok(response); // Возвращаем ответ в формате JSON
    }

    @GetMapping("/drivers")
    public List<User> getAllDrivers() {
        return userService.getUsersByRole(Role.DRIVER);
    }

}
