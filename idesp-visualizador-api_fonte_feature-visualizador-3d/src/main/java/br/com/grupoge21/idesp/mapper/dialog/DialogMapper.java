package br.com.grupoge21.idesp.mapper.dialog;

import br.com.grupoge21.idesp.core.mapper.BaseMapper;
import br.com.grupoge21.idesp.domain.comment.Comment;
import br.com.grupoge21.idesp.domain.dialog.Dialog;
import br.com.grupoge21.idesp.dto.comment.CommentDto;
import br.com.grupoge21.idesp.dto.dialog.DialogDto;
import org.mapstruct.IterableMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.List;

@Mapper(componentModel = "spring")
public interface DialogMapper extends BaseMapper<Dialog, DialogDto> {

    @Mapping(target = "dialog", ignore = true)
    CommentDto commentToCommentDto(Comment comment);

    @Named("toDtoWithoutAuditFields")
    @Mapping(target = "creation", ignore = true)
    @Mapping(target = "lastModification", ignore = true)
    @Mapping(target = "changedBy", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "context.creation", ignore = true)
    @Mapping(target = "context.lastModification", ignore = true)
    @Mapping(target = "context.changedBy", ignore = true)
    DialogDto toDtoWithoutAuditFields(Dialog dialog);

    @IterableMapping(qualifiedByName = "toDtoWithoutAuditFields")
    List<DialogDto> toDtoWithoutAuditFieldsList(List<Dialog> list);

}
