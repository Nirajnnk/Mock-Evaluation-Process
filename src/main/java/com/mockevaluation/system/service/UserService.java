package com.mockevaluation.system.service;

import com.mockevaluation.system.entity.User;
import com.mockevaluation.system.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public User createUser(User user) {
        user.setPassword(com.mockevaluation.system.util.PasswordUtil.hashPassword(user.getPassword()));
        return userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public User validateUser(String email, String password) {
        Optional<User> user = userRepository.findByEmail(email);
        if (user.isPresent()) {
            String hashedPassword = com.mockevaluation.system.util.PasswordUtil.hashPassword(password);
            if (user.get().getPassword().equals(hashedPassword)) {
                return user.get();
            }
        }
        return null;
    }
}
