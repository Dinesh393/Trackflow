package com.trackflow.repository;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.trackflow.entity.RefreshToken;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    // The user is fetched in the same query because open-in-view is disabled.
    @Query("select r from RefreshToken r join fetch r.user where r.tokenHash = :tokenHash")
    Optional<RefreshToken> findByTokenHash(@Param("tokenHash") String tokenHash);

    @Query("select count(r) from RefreshToken r where r.user.userId = :userId "
            + "and r.tokenVersion = :tokenVersion and r.expiresAt > :now")
    long countActive(@Param("userId") int userId,
            @Param("tokenVersion") int tokenVersion,
            @Param("now") LocalDateTime now);

    @Modifying
    @Query("delete from RefreshToken r where r.tokenHash = :tokenHash")
    void deleteByTokenHash(@Param("tokenHash") String tokenHash);

    @Modifying
    @Query("delete from RefreshToken r where r.user.userId = :userId")
    void deleteAllByUserId(@Param("userId") int userId);

    @Modifying
    @Query("delete from RefreshToken r where r.user.userId = :userId and r.expiresAt <= :now")
    void deleteExpired(@Param("userId") int userId, @Param("now") LocalDateTime now);
}
