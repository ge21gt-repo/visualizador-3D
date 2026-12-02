package br.com.grupoge21.idesp.mapper.comment;

import br.com.grupoge21.idesp.core.mapper.BaseMapper;
import br.com.grupoge21.idesp.domain.comment.Comment;
import br.com.grupoge21.idesp.dto.comment.CommentDto;
import org.mapstruct.IterableMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CommentMapper extends BaseMapper<Comment, CommentDto> {

    @Named("toDtoWithoutAuditFieldsAndDialog")
    @Mapping(target = "creation", ignore = true)
    @Mapping(target = "lastModification", ignore = true)
    @Mapping(target = "changedBy", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(target = "dialog", ignore = true)
    CommentDto toDtoWithoutAuditFieldsAndDialog(Comment dialog);

    @IterableMapping(qualifiedByName = "toDtoWithoutAuditFieldsAndDialog")
    List<CommentDto> toDtoWithoutAuditFieldsAndDialogList(List<Comment> list);

}