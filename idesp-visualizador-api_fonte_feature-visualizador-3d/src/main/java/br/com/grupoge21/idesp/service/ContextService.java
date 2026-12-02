package br.com.grupoge21.idesp.service;

import br.com.grupoge21.idesp.core.dto.retorno.ContextByGroupDto;
import br.com.grupoge21.idesp.core.dto.retorno.ContextByInstitutionDto;
import br.com.grupoge21.idesp.core.dto.retorno.ContextDto;
import br.com.grupoge21.idesp.core.dto.retorno.ContextMiniDto;
import br.com.grupoge21.idesp.core.dto.retorno.InstitutionContextsDto;
import br.com.grupoge21.idesp.domain.Context;
import br.com.grupoge21.idesp.domain.group.PermissionGroup;
import br.com.grupoge21.idesp.exception.MapViewerBadRequestException;
import br.com.grupoge21.idesp.mapper.context.ContextMapper;
import br.com.grupoge21.idesp.mapper.group.PermissionGroupMapper;
import br.com.grupoge21.idesp.repository.ContextRepository;
import br.com.grupoge21.idesp.service.dialog.DialogService;
import br.com.grupoge21.idesp.util.StringUtil;
import br.com.grupoge21.idesp.util.TokenUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import javax.transaction.Transactional;
import java.util.*;

@Service
@Slf4j
@RequiredArgsConstructor
public class ContextService {
    private final ContextRepository repository;
    private final PermissionGroupMapper permissionGroupMapper;
    private final ContextMapper mapper;
    @Lazy
    private final DialogService dialogService;

    private void validateApplication(String application1, String application2){
        if (application1.equals(application2))
            return;

        throw new RuntimeException("Era esperado (application: " + application1 + "), mas foi encontrado (application: "+ application2 + ")");
    }
    public Context existsContext(String application, UUID contextId){
        var ctx = repository.findById(contextId);

        if (ctx.isEmpty())
            throw new RuntimeException("Id não existe: ("+contextId+")");

        var contexto = ctx.get();

        validateApplication(application, contexto.getApplication());

        return contexto;
    }

    private Context save(Context context){

        if (context.getDef()) {
            var defaultCtx = repository.findContextByApplicationAndDefIsTrue(context.getApplication()).orElse(null);
            if (defaultCtx != null && !defaultCtx.getId().equals(context.getId())) {
                defaultCtx.setDef(Boolean.FALSE);
                repository.save(defaultCtx);
            }
        }

        return repository.save(context);
    }

    public Context createContext(String application, ContextDto context) throws RuntimeException {
        if (!TokenUtil.isAuthenticated())
            throw new MapViewerBadRequestException("Usuário não tem permissão para criar contexto");

        validateApplication(application, context.getApplication());
        var ctx = new Context();
        ctx.setContext(context.getContext());
        ctx.setTitle(context.getTitle());
        if (context.getDef() != null)
            ctx.setDef(context.getDef());
        ctx.setApplication(context.getApplication());
        ctx.setColor(context.getColor());
        ctx.setDescription(context.getDescription());
        ctx.setInstitutionId(context.getInstitutionId());
        return save(ctx);
    }
    public Context editContext(String application, UUID ctxId, ContextDto context) {
        if (!TokenUtil.isAuthenticated())
            throw new MapViewerBadRequestException("Usuário não tem permissão sobre este contexto");

        var ctx = existsContext(application, ctxId);

        Set<String> userGroups = TokenUtil.getGroupsFromContext();
        String userSub = TokenUtil.getUserSubFromContext();

        var hasGroupAccess = ctx.getGroups().stream()
                .anyMatch(permissionGroup -> canEdit(permissionGroup, userGroups));

        // O usuário que criou o contexto possui acesso, independente do grupo
        var isOwner = ctx.getCreatedBy().equals(userSub);
        var hasAccess = hasGroupAccess || isOwner || TokenUtil.isAdminUser();

        if (!hasAccess)
            throw new MapViewerBadRequestException("Usuário não tem permissao para editar este contexto");

        if (context.getDef() != null)
            ctx.setDef(context.getDef());
        if (Objects.nonNull(context.getContext()))
            ctx.setContext(context.getContext());

        ctx.setTitle(context.getTitle());
        ctx.setColor(context.getColor());
        ctx.setDescription(context.getDescription());
        // O institutionId é definido apenas na criação e não é alterado na edição

        ctx.getGroups().clear();
        ctx.getGroups().addAll(permissionGroupMapper.toEntityList(context.getGroups()));

        return save(ctx);
    }

    public List<ContextDto> listContextByApplication(String application, String q) {
        String normalizedQuery = StringUtil.normalizeString(q);

        List<Context> contexts = repository.findContextByApplication(application).stream()
                .filter(c -> StringUtil.normalizeString(c.getTitle()).contains(normalizedQuery))
                .toList();

       List<Context> publicContexts = contexts.stream()
                    .filter(c ->
                            c.getGroups().stream()
                                    .anyMatch(g -> match(g, Set.of("Todos")) || match(g, Set.of("Todos (idesp)"))) &&
                            c.getGroups().stream()
                                    .noneMatch(g -> match(g, Set.of("Administrator")))
                    )
                    .toList();
                
        if (!TokenUtil.isAuthenticated()) {
            return mapper.toDtoWithoutAuditFieldsList(publicContexts);
        }

        if (TokenUtil.isAdminUser()) {
            return mapper.toDtoWithoutAuditFieldsList(contexts);
        }

        if (TokenUtil.isGestorUser() || TokenUtil.isViewerUser()) {
            Set<String> groupsFromContextToken = TokenUtil.getGroupsFromContext();
            String userSubFromContext = TokenUtil.getUserSubFromContext();

            List<Context> gestorContexts = new ArrayList<>(repository.findAllByApplicationAndGroupsCanViewIsTrueOrCreatedBy(
                    application, new ArrayList<>(groupsFromContextToken), userSubFromContext));

            gestorContexts.addAll(publicContexts);
            gestorContexts = gestorContexts.stream()
                    .filter(c -> StringUtil.normalizeString(c.getTitle()).contains(normalizedQuery))
                    .distinct()
                    .toList();

            return mapper.toDtoWithoutAuditFieldsList(gestorContexts);
        }

        return Collections.emptyList();
    }

    private boolean canEdit(PermissionGroup group, Set<String> groupName){
        if (!group.isCanEdit()) return false;

        return groupName.contains(group.getGroupName());
    }

    private boolean match(PermissionGroup group, Set<String> groupName){
        if (!group.isCanView()) return false;

        return groupName.contains(group.getGroupName());
    }

    public ContextDto getContextById(String application, UUID ctxId) {
        Context context = existsContext(application, ctxId);
        var contextGroups = context.getGroups().stream();

        // Admin tem acesso a todos os contextos
        if (TokenUtil.isAdminUser())
            return mapper.toDtoWithoutAuditFields(context);

        boolean isPublicContext = contextGroups
                .anyMatch(group -> match(group, Set.of("Todos")) || match(group, Set.of("Todos (idesp)")));

        // O Grupo Todos são públicos
        if (isPublicContext)
            return mapper.toDtoWithoutAuditFields(context);

        // Precisa estar autenticado para acessar qualquer contexto que não haja sido marcado como público
        if (!TokenUtil.isAuthenticated())
            throw new MapViewerBadRequestException("Usuário não tem acesso a este contexto");

        Set<String> userGroups = TokenUtil.getGroupsFromContext();
        String userSub = TokenUtil.getUserSubFromContext();

        var hasGroupAccess = context.getGroups().stream()
                .anyMatch(permissionGroup -> match(permissionGroup, userGroups));

        // O usuário que criou o contexto possui acesso, independente do grupo
        var isOwner = context.getCreatedBy().equals(userSub);
        var hasAccess = hasGroupAccess || isOwner;

        if (hasAccess)
            return mapper.toDtoWithoutAuditFields(context);

        throw new MapViewerBadRequestException("Usuário não tem acesso a este contexto");
    }


    public Optional<Context> getDefaultContext(String application) {
        return repository.findContextByApplicationAndDefIsTrue(application);
    }
    public List<String> listAllCategories() {
        return repository.findAllCategories();
    }

    public List<ContextMiniDto> listAllContexts(String q) {
        var list = repository.findAll();

        if (Objects.nonNull(q) && !q.isEmpty()) {
            String normalizedQuery = StringUtil.normalizeString(q);
            list = list.stream()
                    .filter(context -> StringUtil.normalizeString(context.getTitle()).contains(normalizedQuery))
                    .toList();
        }

        return list
                .stream()
                .map(e -> new ContextMiniDto(e.getId(),
                        e.getTitle(),
                        e.getDescription(),
                        e.getColor(),
                        e.getApplication(),
                        e.getCreation(),
                        e.getLastModification(),
                        e.getChangedBy(),
                        e.getChangedByName(),
                        e.getCreatedBy(),
                        e.getCreatedByName())).toList();
    }

    @Transactional
    public void deleteContextById(UUID ctxId) {
        Context context = repository.findById(ctxId)
                .orElseThrow(() -> new MapViewerBadRequestException("contexto nao encontrado"));

        if (TokenUtil.isGestorUser()) {
            String userSubFromContext = TokenUtil.getUserSubFromContext();

            if (!context.getCreatedBy().equals(userSubFromContext)) {
                throw new MapViewerBadRequestException("O perfil gestor nao tem permissao para remover este contexto");
            }
        }

        dialogService.deleteByContextId(ctxId);
        repository.deleteById(ctxId);
    }

    public List<ContextByGroupDto> listContextsByGroup(String application, UUID groupId) {
        log.info("verifica se contexto existe");
        return repository.findAllByApplicationAndGroupId(application, groupId)
                .stream()
                .map(c -> new ContextByGroupDto(c.getId(), c.getTitle(), c.getApplication()))
                .toList();
    }

    public InstitutionContextsDto listContextsByInstitution(UUID institutionId) {
        var contexts = repository.findAllByInstitutionId(institutionId)
                .stream()
                .map(c -> new ContextByInstitutionDto(c.getTitle(), c.getCreatedByName(), c.getCreation(), c.getApplication()))
                .toList();
        return new InstitutionContextsDto(institutionId, contexts, contexts.size());
    }


    public Context favoriteContext(String application, UUID ctxId, Boolean fav) {
        if (!TokenUtil.isAuthenticated())
            throw new MapViewerBadRequestException("Usuário não tem permissão sobre este contexto");
        log.info("verifica se contexto existe");
        var ctx = existsContext(application, ctxId);

        Set<String> userGroups = TokenUtil.getGroupsFromContext();
        String userSub = TokenUtil.getUserSubFromContext();

        var hasGroupAccess = ctx.getGroups().stream()
                .anyMatch(permissionGroup -> canEdit(permissionGroup, userGroups));

        // O usuário que criou o contexto possui acesso, independente do grupo
        var isOwner = ctx.getCreatedBy().equals(userSub);
        var hasAccess = hasGroupAccess || isOwner || TokenUtil.isAdminUser();

        if (!hasAccess)
            throw new MapViewerBadRequestException("Usuário não tem permissao para editar este contexto");

        ctx.setFavorite(fav);
        log.info("favoritado com sucesso");
        return save(ctx);
    }

}
