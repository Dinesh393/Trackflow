package com.trackflow.repository;

import org.springframework.data.jpa.repository.Modifying;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.trackflow.entity.PasswordResetToken;

public interface PasswordResetTokenRepository
        extends JpaRepository<PasswordResetToken, Long> {

    // Plain FOR UPDATE: the "for update of <alias>" that @Lock generates
    // is rejected by TiDB.
    @Query(value = "SELECT * FROM password_reset_tokens "
            + "WHERE token_hash = :tokenHash FOR UPDATE",
            nativeQuery = true)
    Optional<PasswordResetToken> findByTokenHashForUpdate(
            @Param("tokenHash") String tokenHash
    );

    void deleteAllByUser_UserId(Integer userId);

    // Used when a user deletes their account
    @Modifying
    @Query("delete from PasswordResetToken e where e.user.userId = :userId")
    void deleteAllOfUser(@Param("userId") int userId);
}
