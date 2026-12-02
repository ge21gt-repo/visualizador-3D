import { Button, Checkbox, Select } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { FaPlus } from "react-icons/fa";
import { MdClose } from "react-icons/md";
import { Label } from "../../ui/label";

export interface GroupEntity {
  id: string;
  name: string;
}

export interface GroupPermission {
  groupId: string;
  groupName?: string;
  canEdit?: boolean;
  canView?: boolean;
}

function AddBtn({ onClick }: { onClick?: () => void }) {
  return (
    <Button
      onClick={onClick}
      className="flex items-center justify-center w-16 bg-green-600"
    >
      <FaPlus color="white" size={25} />
    </Button>
  );
}

function RemoveBtn({ onClick }: { onClick?: () => void }) {
  return (
    <Button onClick={onClick} className="bg-red-500">
      <MdClose color="white" className="" size={25} />
    </Button>
  );
}

export function Permission({
  groups,
  index,
  onAdd,
  onRemove,
}: {
  groups: GroupEntity[];
  permission?: GroupEntity;
  index?: number;
  onAdd: (opts: any) => void;
  onRemove?: (index: number) => void;
}) {
  const form = useFormContext();


  if (index === undefined) {
    return <AddBtn onClick={() => onAdd({} as any)} />;
  }

  return (
    <div className="flex w-full flex-row justify-between gap-4">
      <Controller
        name={`groups.${index}.groupId`}
        control={form.control}
        render={({ field }) => (
          <Select
            className="w-44"
            {...field}
            onChange={(value) => {
              field.onChange(value);
              const selected = groups?.find((g) => g.id === value);
              form.setValue(`groups.${index}.groupName`, selected?.name);
            }}
            placeholder="Selecionar grupo..."
            showSearch
            allowClear
            filterOption={(input, option) => {
              const group = groups?.find(g => g.id === option?.value);
              if (!group) return false;
              
              return group.name.toLowerCase().includes(input.toLowerCase());
            }}
            options={groups?.map((group: GroupEntity) => ({
              value: group.id,
              label: group.name,
            }))}
          />
        )}
      />
      <Controller
        name={`groups.${index}.canEdit`}
        control={form.control}
        render={({ field }) => (
          <>
            <Label htmlFor="canEdit">Editar</Label>
            <Checkbox {...field} checked={field.value} />
          </>
        )}
      />
      <Controller
        name={`groups.${index}.canView`}
        control={form.control}
        render={({ field }) => (
          <>
            <Label htmlFor="canView">Ver</Label>
            <Checkbox {...field} checked={field.value} />
          </>
        )}
      />
      <RemoveBtn onClick={() => onRemove?.(index)} />
    </div>
  );
}
