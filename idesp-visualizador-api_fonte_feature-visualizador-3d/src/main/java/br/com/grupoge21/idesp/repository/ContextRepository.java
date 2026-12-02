package br.com.grupoge21.idesp.repository;

import br.com.grupoge21.idesp.domain.Context;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ContextRepository extends JpaRepository<Context, UUID> {
    List<Context> findContextByApplication(String application);
    @Query("SELECT c.application FROM Context c GROUP BY c.application")
    List<String> findAllCategories();
    Optional<Context> findContextByApplicationAndDefIsTrue(String application);

    List<Context> findAllByGroupsGroupIdIn(List<UUID> groupIds);

    List<Context> findAllByGroupsGroupNameInOrCreatedBy(List<String> groupNames, String createdBy);

    @Query("SELECT c FROM Context c " +
            "WHERE c.application = :application " +
            "AND (c.createdBy = :createdBy " +
            "OR EXISTS (SELECT 1 FROM c.groups pg WHERE pg.groupName IN :groupNames AND pg.canView = true))")
    List<Context> findAllByApplicationAndGroupsCanViewIsTrueOrCreatedBy(@Param("application") String application,
                                                                        @Param("groupNames") List<String> groupNames,
                                                                        @Param("createdBy") String createdBy);

  @Query("SELECT c FROM Context c JOIN c.groups pg WHERE c.application = :application AND pg.groupId = :groupId")
    List<Context> findAllByApplicationAndGroupId(@Param("application") String application, @Param("groupId") UUID groupId);

    List<Context> findAllByInstitutionId(UUID institutionId);

}
