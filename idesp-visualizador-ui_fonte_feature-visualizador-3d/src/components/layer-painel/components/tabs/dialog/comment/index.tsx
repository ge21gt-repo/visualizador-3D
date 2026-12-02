import { DeleteComment } from "../../../../../../service/dialogs/index.service";
import { BiTrash } from "react-icons/bi";
const Header = ({
  author,
  onDelete,
}: {
  author: string;
  onDelete: () => void;
}) => {
  return (
    <div className="flex w-full flex-row justify-between bg-slate-200 p-2 text-sm">
      <div className="flex flex-row">
        <div className="pr-1 italic">Autor: </div>
        <div className="pl-1 font-semibold">{author}</div>
      </div>
      <div>
        <button className="hover:scale-105" onClick={onDelete}>
          <BiTrash size={18} />
        </button>
      </div>
    </div>
  );
};
const Content = ({ content }: any) => {
  return (
    <div className="bg-slate-100 text-xs">
      <div className="flex flex-row justify-start p-1">
        <div>Vinculo:.</div>
        <div>Criado em: 10/10/2010. 14:00:00</div>
      </div>
      <div className="flex flex-row justify-between p-1">
        <div>Email: {content.email}</div>
      </div>
      <div
        className="p-2 "
        dangerouslySetInnerHTML={{ __html: content.description }}
      ></div>
    </div>
  );
};

export const Comment = ({ comment }: { comment: any }) => {
  const { mutateAsync } = DeleteComment();

  const handleDeleteComment = () => {
    mutateAsync(comment.id);
  };
  return (
    <div className="overflow-hidden">
      <div className="my-1 text-sm font-semibold">Comentários</div>
      <Header author={comment.autor} onDelete={handleDeleteComment} />
      <Content content={comment} />
    </div>
  );
};
