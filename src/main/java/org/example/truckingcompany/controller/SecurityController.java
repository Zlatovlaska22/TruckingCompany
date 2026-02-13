package org.example.truckingcompany.controller;

import org.example.truckingcompany.model.Role;
import org.example.truckingcompany.model.User;
import org.example.truckingcompany.repository.UserRepository;
import org.example.truckingcompany.request.SigninRequest;
import org.example.truckingcompany.request.SignupRequest;
import org.example.truckingcompany.service.UserService;
import org.example.truckingcompany.util.JwtCore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;


import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/auth")
public class SecurityController {

    private UserRepository userRepository;
    private PasswordEncoder passwordEncoder;
    private AuthenticationManager authenticationManager;
    private JwtCore jwtCore;
    private UserService userService;

    @Autowired
    public void setUserRepository(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Autowired
    public void setUserService(UserService userService) {
        this.userService = userService;
    }

    @Autowired
    public void setPasswordEncoder(PasswordEncoder passwordEncoder) {
        this.passwordEncoder = passwordEncoder;
    }

    @Autowired
    public void setAuthenticationManager(AuthenticationManager authenticationManager) {
        this.authenticationManager = authenticationManager;
    }

    @Autowired
    public void setJwtCore(JwtCore jwtCore) {
        this.jwtCore = jwtCore;
    }

    @PostMapping("/signin")
    ResponseEntity<?> signin(@RequestBody SigninRequest signinRequest) {
        System.out.println("Username: " + signinRequest.getUsername());
        System.out.println("Password: " + signinRequest.getPassword());

        // Проверка существования пользователя
        Optional<User> optionalUser = userRepository.findUserByUsername(signinRequest.getUsername());
        if (!optionalUser.isPresent()) {
            System.out.println("User not found");
            return new ResponseEntity<>("User not found", HttpStatus.UNAUTHORIZED);
        }

        User user = optionalUser.get();

        // Проверка пароля
        if (!passwordEncoder.matches(signinRequest.getPassword(), user.getPassword())) {
            System.out.println("Invalid password");
            return new ResponseEntity<>("Invalid password", HttpStatus.UNAUTHORIZED);
        }

        // Попытка аутентификации пользователя
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(signinRequest.getUsername(), signinRequest.getPassword())
            );
        } catch (BadCredentialsException e) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED); // Неверные учетные данные
        }

        // Сохраняем аутентификацию в контексте безопасности
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // Генерируем JWT токен
        String jwt = jwtCore.generateToken(authentication);

        // Получаем роль пользователя
        String role = user.getRole().toString();

        // Возвращаем токен и роль
        return ResponseEntity.ok(Map.of(
                "token", jwt,
                "role", role
        ));
    }



    @PostMapping("/signup")
    ResponseEntity<?> signup(@RequestBody SignupRequest signupRequest) {
        if (userRepository.existsByUsername(signupRequest.getUsername())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Choose different name");
        }
        if (userRepository.existsByEmail(signupRequest.getEmail())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Choose different email");
        }
        User user = new User();
        user.setUsername(signupRequest.getUsername());
        user.setEmail(signupRequest.getEmail());
        user.setPassword(passwordEncoder.encode(signupRequest.getPassword()));
        user.setRole(Role.USER);
        userRepository.save(user);
        return ResponseEntity.ok("Signup successful");
    }

    @GetMapping("/email/{id}")
    public String getEmailById(@PathVariable Long id) {
        Optional<String> email = userService.getEmailById(id);
        return email.orElse("Email not found");
    }
}

