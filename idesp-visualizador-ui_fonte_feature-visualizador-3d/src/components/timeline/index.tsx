import { useCallback, useEffect, useMemo, useState } from "react";
import "vis/dist/vis-timeline-graph2d.min.css";
import moment from "moment";
import "moment/locale/pt-br"; // Importa o idioma
import { Input } from "../ui/input";
import { IoIosArrowDown, IoIosArrowUp, IoMdClose } from "react-icons/io";
import { cn } from "../../utils/cn";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../ui/select";
import "./moment.util";
import { FaGear, FaICursor, FaRegClock } from "react-icons/fa6";
import {
  FaPause,
  FaPlay,
  FaRegCalendarAlt,
  FaStepBackward,
  FaStepForward,
  FaStop
} from "react-icons/fa";
import { Button } from "../ui/button";
import { PiBracketsSquareBold } from "react-icons/pi";
import { Controller, FormProvider, get, useFormContext } from "react-hook-form";
import { useLayers } from "../layer-painel/components/folder/hook";
import { cswLayerType } from "../../service/mock/context-map";
import { Popover, Switch, Tooltip } from "antd";
import { BsQuestionCircleFill } from "react-icons/bs";
import { Label } from "../ui/label";
import { getTitle } from "../layer-painel/components/folder/folder-item";
import TimelineSlider from "./slider";

moment.locale("pt-br"); // Define o idioma como português

enum KeyNumer {
  date = "date",
  month = "month",
  week = "week",
  year = "year",
  hour = "hour",
  minute = "minute",
  second = "second"
}

const numberPickers = [
  KeyNumer.date,
  KeyNumer.year,
  KeyNumer.hour,
  KeyNumer.minute,
  KeyNumer.second
];

enum Unidades {
  year = "Ano",
  month = "Mês",
  week = "Semana",
  date = "Dia",
  hour = "Hora",
  minute = "Minuto",
  second = "Segundo"
}

const second = 1000;

const listaUnidades = [
  [KeyNumer.year, Unidades.year],
  [KeyNumer.month, Unidades.month],
  [KeyNumer.week, Unidades.week],
  [KeyNumer.date, Unidades.date],
  [KeyNumer.hour, Unidades.hour],
  [KeyNumer.minute, Unidades.minute],
  [KeyNumer.second, Unidades.second]
];
function TypePicker({ disabled }: { disabled?: boolean }) {
  const timelineConifg = useFormContext();

  return (
    <div className="flex flex-col justify-center items-center w-full">
      <Controller
        control={timelineConifg.control}
        name="timeline.config.unitType"
        render={({ field }) => (
          <Select
            disabled={disabled}
            defaultValue={field.value}
            onValueChange={(value) => field.onChange(value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent style={{ zIndex: 9999 }}>
              <SelectGroup>
                {listaUnidades.map(([key, type]) => (
                  <SelectItem value={key}>{type}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        )}
      />
    </div>
  );
}

function MonthPicker({
  rangeType,
  type
}: {
  rangeType: "start" | "end";
  type: KeyNumer;
  disabled?: boolean;
}) {
  const form = useFormContext();

  const current = form.watch(`timeline.${rangeType}.current`) ?? moment();
  const month = form.watch(`timeline.${rangeType}.month`) ?? current.month();

  if (type !== KeyNumer.month) return null;

  return (
    <div className="flex flex-col justify-center items-center w-12">
      <Select
        value={String(month)}
        onValueChange={(value) => {
          const currentMonth = current.month();

          form.setValue(`timeline.${rangeType}.${type}`, value);
          current.set("month", value);

          if (+currentMonth < +value) {
            form.setValue(`timeline.${rangeType}.date`, 1);
            current.set("date", 1);
          }

          if (+currentMonth > +value) {
            const max = current.daysInMonth();
            form.setValue(`timeline.${rangeType}.date`, max);
            current.set("date", max);
          }

          form.setValue(`timeline.${rangeType}.current`, current.clone());
        }}
      >
        <SelectTrigger className="w-16">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {moment.monthsShort().map((type, index) => (
              <SelectItem value={String(index)}>{type}</SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

function NumberPicker({
  rangeType,
  type,
  disabled
}: {
  rangeType: "start" | "end";
  type: KeyNumer;
  disabled?: boolean;
}) {
  const form = useFormContext();
  const numberPicker = numberPickers.includes(type);
  const yearWidth = KeyNumer.year === type && "w-14";

  const change = useCallback(
    (op: number, exact?: boolean) => {
      const key = `timeline.${rangeType}.${type}`;
      const current =
        form.getValues(`timeline.${rangeType}.current`) ?? moment();

      const value = form.getValues(key);
      const newValue = exact ? Number(op) : Number(op) + Number(value);

      if (newValue < 1 && [KeyNumer.date, KeyNumer.month].includes(type))
        return;
      if (newValue < 0) return;

      if (type === KeyNumer.date) {
        const max = current.daysInMonth();

        if (newValue > max && op != -1) return;
      }

      if (type === KeyNumer.month && newValue > 12) return;
      form.setValue(`timeline.${rangeType}.${type}`, newValue);

      current.set(type, newValue);

      form.setValue(`timeline.${rangeType}.current`, current.clone());
    },
    [form, rangeType, type]
  );

  const currentValue = form.watch(`timeline.${rangeType}.${type}`);

  if (numberPicker)
    return (
      <div
        className={cn(
          "flex flex-col justify-center items-center w-12",
          yearWidth
        )}
      >
        <IoIosArrowUp
          onClick={() => change(1)}
          className={cn(
            "hover:text-Secondary-600 cursor-pointer",
            disabled && "cursor-not-allowed"
          )}
        />
        <Input
          className={cn("w-10 text-center", yearWidth)}
          max={31}
          disabled={disabled}
          value={currentValue}
          onChange={(e) => {
            change(Number(e.target.value), true);
          }}
        />
        <IoIosArrowDown
          onClick={() => change(-1)}
          className={cn(
            "hover:text-Secondary-600 cursor-pointer",
            disabled && "cursor-not-allowed"
          )}
        />
      </div>
    );

  return <MonthPicker {...{ rangeType, type, disabled }} />;
}

function PosIndicator({ type }: { type: "start" | "end" }) {
  const form = useFormContext();
  const range = form.watch("timeline.config.range");

  if (!range)
    return (
      <Tooltip title="Você está no modo de edição de um único ponto no tempo">
        <FaICursor />
      </Tooltip>
    );

  const isStart = type === "start";
  const title = isStart ? "Tempo inicial" : "Tempo final";
  const item = isStart ? "[" : "]";
  return (
    <Tooltip title={title}>
      <p className="font-bold text-lg text-center">{item}</p>
    </Tooltip>
  );
}

function TimelineComponent({ type }: { type: "start" | "end" }) {
  const { setTime } = useLoadTimeline();

  const handleCurrent = useCallback(() => {
    setTime(moment(), type);
  }, [setTime, type]);

  return (
    <div className="flex items-center gap-1 bg-background px-2 rounded-md">
      <PosIndicator type={type} />
      <Tooltip title="Clique para definir a data e hora atual">
        <FaRegCalendarAlt className="cursor-pointer" onClick={handleCurrent} />
      </Tooltip>
      <NumberPicker type={KeyNumer.date} rangeType={type} /> <span />
      <NumberPicker type={KeyNumer.month} rangeType={type} /> <span />
      <span />
      <NumberPicker type={KeyNumer.year} rangeType={type} /> <span />
      <FaRegClock />
      <NumberPicker type={KeyNumer.hour} rangeType={type} /> <span>:</span>
      <NumberPicker type={KeyNumer.minute} rangeType={type} /> <span>:</span>
      <NumberPicker type={KeyNumer.second} rangeType={type} />
      <p className="font-bold text-xs font-sans">UTC +00</p>
    </div>
  );
}

function getAllServices(
  groups: Array<{
    layers: { options: { visible: boolean }; service: cswLayerType }[];
  }>
) {
  return groups
    .map((f, folderIndex: number) =>
      (f.layers || []).map((l, layerIndex: number) => ({
        ...l,
        folderIndex,
        layerIndex
      }))
    )
    .flat()
    .filter((l) => l.options.visible)
    .map((l) => ({
      ...l.service,
      folderIndex: l.folderIndex,
      layerIndex: l.layerIndex
    }));
}

function FornConfig() {
  const timelineConifg = useFormContext();

  const useGuide = timelineConifg.watch("timeline.config.useGuide");

  return (
    <div className="flex flex-col gap-2">
      <p className="font-bold text-md">Configurações da Linha do Tempo</p>

      <hr className="mb-4" />

      <div className="flex gap-2 items-center">
        <Label>Percorrer registros temporais da camada guia</Label>
        <span>
          <BsQuestionCircleFill className="text-Primary-600" />
        </span>

        <Controller
          control={timelineConifg.control}
          name="timeline.config.useGuide"
          render={({ field }) => <Switch {...field} checked={field.value} />}
        />
      </div>

      <hr className="my-2" />

      <p className="font-bold text-md">Configurações de Animação</p>
      <Label>Duração da exibição do frame (segundos)</Label>
      <Input
        type="number"
        {...timelineConifg.register("timeline.config.animationDuration")}
      />

      <div className="flex gap-2 items-center">
        <Label>Unidade temporal</Label>
        <Tooltip title="Define o passo de reprodução da animação. Por padrão, essa opção está desativada e a sequência de etapas é definida pelos registros da camada do guia. Se ativada, uma unidade de tempo fixa (em segundos, minutos, horas, dias, meses ou anos) pode ser definida como o passo da animação.">
          <BsQuestionCircleFill className="text-Primary-600" />
        </Tooltip>
      </div>

      <div className="flex gap-2">
        <Input
          disabled={useGuide}
          {...timelineConifg.register("timeline.config.unit")}
        />
        <TypePicker disabled={useGuide} />
      </div>
    </div>
  );
}
export const useLoadTimeline = () => {
  const form = useFormContext();

  const isOpen = form.watch("timeline.config.isOpen");
  const setOpen = useCallback(
    (isOpen: boolean) => form.setValue("timeline.config.isOpen", isOpen),
    [form]
  );

  const setTime = useCallback(
    (time: moment.Moment, type: "start" | "end") => {
      form.setValue(`timeline.${type}.current`, time);
      form.setValue(`timeline.${type}.date`, time.date());
      form.setValue(`timeline.${type}.month`, time.month());
      form.setValue(`timeline.${type}.year`, time.year());
      form.setValue(`timeline.${type}.hour`, time.hour());
      form.setValue(`timeline.${type}.minute`, time.minute());
      form.setValue(`timeline.${type}.second`, time.second());
    },
    [form]
  );
  const loadConfig = useCallback(
    (service: any) => {
      form.setValue("timeline.config.isOpen", true);
      form.setValue("timeline.config.layer", service);

      const [start, end] = get(service, "Dimension.#text", "").split("/");
      const setededDates = get(service, "Dimension.#text", "").split(",");

      const defaultStart = get(service, "Dimension.$default");

      const isCurrent = defaultStart === "current";

      const current = isCurrent
        ? moment()
        : moment(defaultStart ?? start, "YYYY-MM-DDTHH:mm:ss[Z]");

      form.setValue("timeline.start.default", current);

      form.setValue(
        "timeline.start.options",
        setededDates.length > 1 ? setededDates : undefined
      );

      setTime(current, "start");

      const endTime = end ? moment(end) : current.clone().add(1, "day");

      form.setValue("timeline.end.default", endTime);
      setTime(endTime, "end");
      setOpen(true);
    },
    [form, setOpen, setTime]
  );

  return { loadConfig, isOpen, setOpen, setTime };
};

export function TimelinePlugin() {
  const [configOpen, setConfigOpen] = useState(false);
  const { isOpen, loadConfig, setOpen, setTime } = useLoadTimeline();

  const form = useFormContext();

  const timelineConfig = form.watch("timeline.config");
  const range = get(timelineConfig, "range");

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const folders = form.watch("folders");
  const services = useMemo(
    () => getAllServices(folders || []),
    [JSON.stringify(folders)]
  );

  const { data } = useLayers(services);

  useEffect(() => {
    if (!Array.isArray(data) || !isOpen) return;

    const dimensionLayers = data
      .map((l, layerIndex) => ({ ...l, layerIndex }))
      .filter((l) => get(l, "Dimension"));

    const firstItem = dimensionLayers?.[0];

    if (!firstItem) {
      form.setValue("timeline.start", {});
      form.setValue("timeline.end", {});

      return;
    }

    const config = form.getValues("timeline.config");

    if (!config)
      form.setValue("timeline.config", {
        useGuide: true,
        animationDuration: 5,
        unit: 1,
        unitType: KeyNumer.date
      });

    // loadConfig(firstItem);
  }, [data, form, loadConfig, setTime]);

  const [isPlaying, setPlayer] = useState<NodeJS.Timeout>();

  const pause = useCallback(() => {
    if (isPlaying) {
      clearInterval(isPlaying);
      setPlayer(undefined);
    }
  }, [isPlaying]);

  const stop = useCallback(() => {
    pause();
    const defaultStart = form.getValues("timeline.start.default") ?? moment();
    setTime(defaultStart, "start");
    const defaultEnd = form.getValues("timeline.end.default") ?? moment();
    setTime(defaultEnd, "end");
  }, [form, pause, setTime]);

  const handleOnConfig = useCallback(
    (action: "add" | "subtract") => {
      const unitType = form.getValues("timeline.config.unitType");
      const unit = form.getValues("timeline.config.unit");

      const current = form.getValues("timeline.start.current");
      const options = form.getValues("timeline.start.options");

      if (options) {
        const index = options.indexOf(
          current.format("YYYY-MM-DDTHH:mm:ss.mmm[Z]")
        );
        const nextIndex = action === "add" ? index + 1 : index - 1;

        const next = options[nextIndex] ?? options[0];
        const newCurrent = moment(next, "YYYY-MM-DDTHH:mm:ss[Z]");

        if (range) {
          form.setValue("timeline.config.range", false);
          return;
        }
        setTime(newCurrent, "start");

        return;
      }

      let unitTo = String(unitType).toLowerCase()[0];
      if (unitType === KeyNumer.month) unitTo = unitTo.toUpperCase();

      const newCurrent = current.clone()[action](unit, unitTo);

      setTime(newCurrent, "start");

      if (!range) return;

      const currentEnd = form.getValues("timeline.end.current");
      const newCurrentEnd = currentEnd.clone()[action](unit, unitTo);

      setTime(newCurrentEnd, "end");
    },
    [form, range, setTime]
  );

  const play = useCallback(() => {
    const time = form.getValues("timeline.config.animationDuration") ?? 5;

    handleOnConfig("add");
    const _play = setInterval(() => handleOnConfig("add"), time * second);

    setPlayer(_play);
  }, [form, handleOnConfig]);

  const stepForward = useCallback(() => {
    handleOnConfig("add");
  }, [handleOnConfig]);

  const stepBackward = useCallback(() => {
    handleOnConfig("subtract");
  }, [handleOnConfig]);

  if (!Array.isArray(data)) return;

  const dimensionLayers = data
    .map((l, layerIndex) => ({ ...l, layerIndex }))
    .filter((l) => get(l, "Dimension"));

  const firstItem = dimensionLayers?.[0];
  if (!firstItem || !isOpen) return;

  const layer = form.watch("timeline.config.layer");

  return (
    <div className="absolute left-16 bottom-0 flex px-4 py-2 flex-col gap-2">
      <div className="flex items-center gap-2 bg-background w-full px-4 py-1 rounded-xl">
        <FaRegClock />
        {getTitle(layer)}
      </div>
      <FormProvider {...form}>
        <TimelineComponent type="start" />
        {range && <TimelineComponent type="end" />}
      </FormProvider>
      <div className="flex justify-between h-12">
        <Button
          tooltip="Alterna entre a exibição de um intervalo de tempo ou um único ponto no tempo"
          variant={!range ? "default" : "secondary"}
          className="text-lg"
          onClick={() => form.setValue("timeline.config.range", !range)}
        >
          <PiBracketsSquareBold />
        </Button>
        <div>
          <Button
            onClick={stepBackward}
            className="text-lg rounded-none rounded-s-md"
          >
            <FaStepBackward />
          </Button>
          {!isPlaying ? (
            <Button onClick={play} className="text-lg rounded-none">
              <FaPlay />
            </Button>
          ) : (
            <Button onClick={pause} className="text-lg rounded-none">
              <FaPause />
            </Button>
          )}
          <Button onClick={stop} className="text-lg rounded-none">
            <FaStop />
          </Button>
          <Button
            className="text-lg rounded-none rounded-e-md"
            onClick={stepForward}
          >
            <FaStepForward />
          </Button>
        </div>
        <div>
          <Popover open={configOpen} content={<FornConfig />}>
            <Button
              tooltip="Configurações da linha do tempo"
              variant={configOpen ? "secondary" : "default"}
              className="text-lg rounded-none rounded-s-md"
              onClick={() => setConfigOpen(!configOpen)}
            >
              <FaGear />
            </Button>
          </Popover>
          <Button
            tooltip="Fechar linha do tempo"
            className="text-lg rounded-none rounded-e-md"
            onClick={() => setOpen(!isOpen)}
          >
            <IoMdClose />
          </Button>
        </div>
      </div>
    </div>
  );
}
