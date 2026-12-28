package com.trackflow.repository;

import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.trackflow.entity.User;

public interface UserRepository extends JpaRepository<User, Integer>{
	public Optional<User> findByEmail(String email);
	public boolean existsByEmail(String email);

    // Used when a user deletes their account
    @Modifying
    @Query("delete from User u where u.userId = :userId")
    void deleteByUserId(@Param("userId") int userId);
}
