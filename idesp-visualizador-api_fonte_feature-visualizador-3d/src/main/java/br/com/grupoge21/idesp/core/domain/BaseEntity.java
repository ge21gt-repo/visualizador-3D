package br.com.grupoge21.idesp.core.domain;

import br.com.grupoge21.idesp.util.TokenUtil;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;

import javax.persistence.*;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@MappedSuperclass
public abstract class BaseEntity implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO, generator = "uuid")
    private UUID id;
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime creation;
    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime lastModification;
    @Column(nullable = false)
    private String changedBy;
    @Column(nullable = true)
    private String changedByName;
    @Column(nullable = false)
    private String createdBy;
    @Column(nullable = true)
    private String createdByName;

    protected BaseEntity(UUID id) {
        this.id = id;
    }

    @PrePersist
    protected void onCreate() {
        String sub = TokenUtil.getUserSubFromContext();
        String fullName = TokenUtil.getUserFullNameFromContext();
        setCreatedBy(sub);
        setCreatedByName(fullName);
        setChangedBy(sub);
        setChangedByName(fullName);
    }

    @PreUpdate
    protected void onUpdate() {
        setChangedBy(TokenUtil.getUserSubFromContext());
        setChangedByName(TokenUtil.getUserFullNameFromContext());
    }

}
