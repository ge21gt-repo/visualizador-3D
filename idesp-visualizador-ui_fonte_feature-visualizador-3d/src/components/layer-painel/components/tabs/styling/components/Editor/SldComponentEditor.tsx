import { Alert, Popconfirm, Tooltip } from "antd";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Input } from "../../../../../../ui/input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "../../../../../../ui/form";
import { cn } from "../../../../../../../utils/cn";
import {
  BiCopy,
  BiDownArrowAlt,
  BiFilter,
  BiFullscreen,
  BiRuler,
  BiTrash,
  BiUpArrowAlt
} from "react-icons/bi";
import { ContextMapService } from "../../../../../../../service/context-map";
import { STYLING_KEY } from ".";
import { useEffect } from "react";
import { PointSymbolizer } from "./PointSymbolizer";
import { LineSymbolizer } from "./LineSymbolizer";
import { PolygonSymbolizer } from "./PolygonSymbolizer";
import { TextSymbolizer } from "./TextSymbolizer";
import { Accordion } from "../../../../../../ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogTrigger
} from "../../../../../../ui/ui/dialog";

const rulesComponent = {
  PointSymbolizer,
  LineSymbolizer,
  PolygonSymbolizer,
  TextSymbolizer
};

// UTILS

function Rule(props) {
  const components = Object.keys(props)
    .filter((key) => key in rulesComponent)
    .map((key) => ({
      Component: rulesComponent[key as keyof typeof rulesComponent]
    }));

  return (
    <div
      key={props.rulesKey}
      className={cn(
        "group w-full border border-Primary-600 shadow-lg rounded-lg p-2",
        props?.noFullScreen && "border-none shadow-none"
      )}
    >
      <div className="flex w-full justify-between gap-1">
        <RuleLegendName {...props} />
        {!props?.noFullScreen && (
          <div className="group-hover:flex hidden items-start gap-1">
            {/* <Filter /> */}
            <Tooltip title="Escala de exibição" className="cursor-pointer">
              <Scale {...props} />
            </Tooltip>
            {props?.copyRule && (
              <Tooltip title="Copiar regra" className="cursor-pointer">
                <BiCopy
                  onClick={props?.copyRule}
                  size={24}
                  className="cursor-pointer"
                />
              </Tooltip>
            )}
            <Tooltip title="Excluir regra" className="cursor-pointer">
              <RemoveRule {...props} />
            </Tooltip>

            <Dialog modal={false}>
              <DialogTrigger>
                <Tooltip title="Visalizar em modal" className="cursor-pointer">
                  <BiFullscreen size={24} className="cursor-pointer" />
                </Tooltip>
              </DialogTrigger>
              <DialogContent
                className="w-[5vw] min-w-[400px]"
                onInteractOutside={(e) => {
                  e.preventDefault();
                }}
              >
                <Rule key={props.rulesKey} {...props} noFullScreen />
              </DialogContent>
            </Dialog>

            {props?.goForward && (
              <Tooltip title="Mover regra para cima" className="cursor-pointer">
                <BiUpArrowAlt
                  size={24}
                  className="cursor-pointer"
                  onClick={props.goForward}
                />
              </Tooltip>
            )}
            {props?.goBack && (
              <Tooltip title="Mover regra para baixo" className="cursor-pointer">
                <BiDownArrowAlt
                  size={24}
                  className="cursor-pointer"
                  onClick={props.goBack}
                />
              </Tooltip>
            )}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Accordion type={props?.noFullScreen ? "single" : "multiple"}>
          {components.map(({ Component }) => (
            <Component {...props} />
          ))}
        </Accordion>
      </div>
    </div>
  );
}

function RuleLegendName(props) {
  const form = useFormContext();

  return (
    <FormField
      control={form.control}
      name={`${props.rulesKey}.Name`}
      render={() => (
        <FormItem className="w-full">
          <FormLabel className="flex gap-2">Rótulo da legenda</FormLabel>
          <FormControl>
            <Input
              {...form.register(`${props.rulesKey}.Name`)}
              placeholder="Nome"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function Filter() {
  return (
    <Tooltip title="Filtrar" className="cursor-pointer">
      <BiFilter size={24} />
    </Tooltip>
  );
}

function Scale(props) {
  const form = useFormContext();
  return (
    <Popconfirm
      placement="left"
      title="Escala"
      description={
        <>
          <div className="flex flex-col">
            <Input
              label="Escala máxima 1:(cm)"
              {...form.register(`${props.rulesKey}.MaxScaleDenominator`, {
                required: true,
                maxLength: 100
              })}
            />
            <Input
              label="Escala mínima 1:(cm)"
              {...form.register(`${props.rulesKey}.MinScaleDenominator`, {
                required: true,
                maxLength: 100
              })}
            />
          </div>
        </>
      }
      okText="Ok"
      cancelText="Cancelar"
    >
      <Tooltip title="Escala" placement="bottom" className="cursor-pointer">
        <BiRuler size={24} />
      </Tooltip>
    </Popconfirm>
  );
}

function RemoveRule(props) {
  const form = useFormContext();

  const removeRule = () => {
    const ruleIndex = props.rulesKey.split(".").pop();
    const rulesArrayKey = props.rulesKey.split(".").slice(0, -1).join(".");
    const rules = form.getValues(rulesArrayKey);
    const newRulesArray = rules.filter((_, index) => index !== +ruleIndex);
    form.setValue(rulesArrayKey, newRulesArray);
  };

  return (
    <Tooltip title="Remover" className="cursor-pointer">
      {<BiTrash size={24} onClick={removeRule} />}
    </Tooltip>
  );
}

export function SldComponentEditor({ onClose }) {
  const { watch, setValue, getValues, control } = useFormContext();
  const stylingId = watch(STYLING_KEY);

  const sld = watch(`${stylingId}.options.currentSld`);
  const rulesKey = `${stylingId}.options.currentSldObj.StyledLayerDescriptor.NamedLayer.UserStyle.FeatureTypeStyle.Rule`;

  useEffect(() => {
    if (!sld) return;
    const value = ContextMapService.parseXml(
      sld
        ?.replace(/sld:/g, "")
        ?.replace(/ogc:/g, "")
        .replace(/<CssParameter\/>/g, "")
    );
    console.log({
      value
    });
    setValue(`${stylingId}.options.currentSldObj`, value);
    const rules = getValues(rulesKey);
    const rulesArray = Array.isArray(rules) ? rules : [rules];
    setValue(rulesKey, rulesArray);
  }, [setValue, sld, stylingId]);

  const rules = watch(rulesKey) ?? [];

  const { move, insert } = useFieldArray({
    control,
    name: rulesKey
  });

  const goForward =
    ({ ...props }) =>
    () => {
      move(props.index, props.index + 1);
    };
  const goBack =
    ({ ...props }) =>
    () => {
      move(props.index, props.index - 1);
    };

  const copyRule =
    ({ ...props }) =>
    () => {
      const rule = props;
      insert(props.index + 1, rule);
    };

  return (
    <div className="flex flex-col gap-4 h-full overflow-auto pr-2">
      <Alert
        closable
        type="warning"
        description="É necessário salvar para refletir as alterações no mapa."
      />
      {[...rules]
        .map((args, index) => ({ ...args, index }))
        .reverse()
        .map(({ index, ...args }, listIndex) => (
          <Rule
            key={args.rulesKey}
            {...args}
            goForward={listIndex > 0 ? goForward({ index, ...args }) : null}
            goBack={
              listIndex < rules.length - 1 ? goBack({ index, ...args }) : null
            }
            copyRule={copyRule({ index, ...args })}
            rulesKey={`${rulesKey}.${index}`}
          />
        ))}
    </div>
  );
}
