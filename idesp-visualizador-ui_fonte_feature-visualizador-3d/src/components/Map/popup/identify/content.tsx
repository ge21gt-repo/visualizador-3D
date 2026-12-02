/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
import { useCallback, useEffect, useState } from "react";
import { Navigation } from "./navigation";
import { Button } from "../../../ui/button";
import { useMap } from "react-leaflet";
import { bbox } from "@turf/turf";
import { Text } from "../../../ui/Catalog/components/Card";
import {
  avaliableEdit,
  avaliableNames,
  EDITABLE_RULES,
  EditFeatureMode,
  ShowAndEditGeom
} from "./wfst/edit-feature";
import {
  deleteFeature,
  filterByFeatureId,
  insertFeature,
  propertyXml,
  transactionXml,
  updateGeomentryXML,
  updateXml
} from "./wfst/service/update";
import { getLayerName } from "../../../layer-painel/components/folder/item-properties";
import { proxyClient } from "../../../../service/api";
import { useKc } from "../../../../service/auth/useKc";
import { Dropdown, MenuProps, message, Modal, Tooltip } from "antd";
import { ContextMapService } from "../../../../service/context-map";
import { Controller, get, useFormContext } from "react-hook-form";
import { FaList, FaRegSave } from "react-icons/fa";
import { useCreateMode, useEditMode } from "./wfst/context/useEditMode";
import { IoMdMore } from "react-icons/io";
import { Input } from "../../../ui/input";
import { Label } from "../../../ui/label";
import L from "leaflet";
import { DescribeFeature } from "./service";
import { useLayer } from "../../../layer-painel/components/folder/hook";
import { longitudionalSchema } from "../../../ui/side-bar/actions/logintudional-profile";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../../../ui/select";

function isBoolean(value: any) {
  return typeof value === "boolean" || ["true", "false"].includes(value);
}

function getValue(value: any) {
  if (isBoolean(value)) {
    return (
      <Text qtdShow={30}>
        {String(value) === "true" ? "Verdadeiro" : "Falso"}
      </Text>
    );
  }

  if (String(value).startsWith("http")) {
    const url = new URL(value);
    return (
      <a href={value} target="_blank">
        {url.host}
      </a>
    );
  }

  return <Text qtdShow={30}>{value}</Text>;
}

export const wfstFormFields = "wfst.formValues";

function EditableValue({
  fieldKey,
  value
}: {
  fieldKey: string;
  value: string;
}) {
  const { register, setValue, control } = useFormContext();
  const { createMode } = useCreateMode();
  const { editMode } = useEditMode();

  useEffect(() => {
    if (createMode || editMode) {
      setValue(`${wfstFormFields}.${fieldKey}`, value);
      return () => {
        setValue(`${wfstFormFields}.${fieldKey}`, undefined);
      };
    }
  }, [createMode, editMode, fieldKey, setValue, value]);
  // TODO: implementar booleano para editar o campo
  if (editMode || createMode) {
    return (
      <tr>
        <Label>{fieldKey}</Label>
        {isBoolean(value) ? (
          <Controller
            name={`${wfstFormFields}.${fieldKey}`}
            control={control}
            render={({ field }) => (
              <Select
                defaultValue={String(value)}
                onValueChange={(e) => {
                  field.onChange(e === "Verdadeiro" ? true : false);
                }}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent className="w-[200px]">
                  <SelectGroup>
                    <SelectItem value="true">Verdadeiro</SelectItem>
                    <SelectItem value="false">Falso</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
        ) : (
          <Input
            {...register(`${wfstFormFields}.${fieldKey}`, {
              value
            })}
          />
        )}
      </tr>
    );
  }

  return (
    <tr key={fieldKey} className="border-b py-4">
      <td className="text-sm font-bold text-neutral-600 text-start align-top pr-2">
        {fieldKey}
      </td>
      <td className="text-sm">{getValue(value)}</td>
    </tr>
  );
}

function getTableProperties(properties: Record<string, any>) {
  return Object.entries(properties ?? {}).map(([key, value]) => (
    <EditableValue fieldKey={key} value={value} />
  ));
}

export function Content(currentLayer: any) {
  const map = useMap();
  const form = useFormContext();
  const { actions, editMode, geomToSave } = useEditMode();
  const { getToken, hasResourceRole } = useKc();
  const [index, setIndex] = useState(0);
  const canEdit = EDITABLE_RULES.some((role) => hasResourceRole(role));
  const { data: describe } = DescribeFeature({
    layerName: currentLayer?.ctxService?.layerName,
    server: currentLayer?.owsService?.getMap
  });

  useEffect(() => {
    if (!currentLayer?.data?.features || !currentLayer?.data?.features?.[index])
      setIndex(0);
  }, [currentLayer, index]);

  const onChange = (crrIndex: number) => {
    if (!currentLayer?.data?.features?.length) return;
    if (crrIndex < 0 || crrIndex >= currentLayer?.data?.features?.length) {
      if (crrIndex < 0) {
        setIndex(currentLayer?.data?.features?.length - 1);
      }
      if (crrIndex >= currentLayer?.data?.features?.length) {
        setIndex(0);
      }
      return;
    }
    setIndex(crrIndex);
  };

  if (!currentLayer?.data) return null;

  const currentData = currentLayer?.data?.features?.[index];
  if (!currentData) return <h1>Não possui dados para listar.</h1>;

  async function editGeom(e: any) {
    try {
      const geom =
        e?.target?.toGeoJSON?.()?.geometry ?? e?.layer?.toGeoJSON?.()?.geometry;

      const newData = {
        ...currentData,
        geometry: geom
      };

      const xml = updateGeomentryXML({
        propertyName: newData.geometry_name ?? "geom",
        geojson: newData,
        typeName: getLayerName(currentLayer?.owsService),
        featureId: currentData.id
      });

      actions.geomToSave(xml);
    } catch (error) {
      message.error("Erro ao editar a geometria!");
    }
  }

  async function save() {
    const formValues = form.getValues(wfstFormFields);

    try {
      const fields = Object.entries(formValues).reduce((acc, [name, value]) => {
        const field = propertyXml({
          name,
          value
        });

        return acc + field;
      }, "");

      const xml = geomToSave ?? "";

      const filter = filterByFeatureId(currentData.id);

      if (!filter) {
        message.error("Não foi possível encontrar o filtro para a feature.");
        return;
      }

      const transaction = transactionXml({
        action: updateXml({
          typeName: getLayerName(currentLayer?.owsService),
          property: `${xml}${fields}${filter}`
        }),
        workspace: describe?.data?.targetPrefix!,
        xmlns: describe?.data?.targetNamespace!
      });
      const token = getToken();

      const { data } = await proxyClient.post(
        currentLayer?.owsService.getMap,
        transaction,
        {
          headers: {
            "Content-Type": "text/xml",
            Authorization: token ? `Bearer ${getToken()}` : undefined
          }
        }
      );

      if (String(data).includes("ServiceExceptionReport")) {
        const parsed = ContextMapService.parseXml(data);
        message.error(get(parsed, "ServiceExceptionReport.ServiceException"));
        return;
      }

      if (String(data).includes("wfs:SUCCESS")) {
        message.success("Edição realizada com sucesso!");
      }
      currentLayer?.refetch?.();

      form.setValue("identify", {});
      form.setValue(wfstFormFields, {});

      map.eachLayer(function (layer) {
        if (layer instanceof L.TileLayer.WMS) {
          // Atualiza os parâmetros com timestamp para forçar recarregamento
          if (layer.options.layer === currentLayer.ctxService.layerName)
            layer.setParams({ _refresh: Date.now() });
        }
      });

      actions.toggle(false);
    } catch (error) {
      message.error("Erro ao salvar edição!");
    }
  }

  const deleteFeatureAsync = useCallback(async () => {
    const xml = deleteFeature({
      typeName: getLayerName(currentLayer?.owsService),
      featureId: currentData.id
    });
    const token = getToken();

    const { data } = await proxyClient.post(
      currentLayer?.owsService.getMap,
      xml,
      {
        headers: {
          "Content-Type": "text/xml",
          Authorization: token ? `Bearer ${getToken()}` : undefined
        }
      }
    );
    if (String(data).includes("ServiceExceptionReport")) {
      const parsed = ContextMapService.parseXml(data);
      message.error(get(parsed, "ServiceExceptionReport.ServiceException"));
      return;
    }
    if (String(data).includes("wfs:SUCCESS")) {
      message.success("Registro excluído com sucesso!");
    }
    currentLayer?.refetch?.();

    form.setValue("identify", {});
    form.setValue(wfstFormFields, {});

    map.eachLayer(function (layer) {
      if (layer instanceof L.TileLayer.WMS) {
        // Atualiza os parâmetros com timestamp para forçar recarregamento
        if (layer.options.layer === currentLayer.ctxService.layerName)
          layer.setParams({ _refresh: Date.now() });
      }
    });
  }, [currentData.id, currentLayer, form, getToken, map]);

  const configLongitudionalProfile = form.watch("longitudinal-profile");
  const hasConfig = longitudionalSchema.safeParse(configLongitudionalProfile);
  const items: MenuProps["items"] = [
    {
      key: "locate",
      label: (
        <Button
          variant="link"
          onClick={() => {
            const c = bbox(currentData as any);
            map.fitBounds(
              [
                [c[1], c[0]],
                [c[3], c[2]]
              ],
              { padding: [50, 50], maxZoom: 19 }
            );
          }}
        >
          Localizar no mapa
        </Button>
      )
    },
    ...(hasConfig
      ? [
          {
            key: "use-longitudinal-profile",
            label: (
              <Button
                variant="link"
                onClick={() => {
                  form.setValue("longitudinal-profile.geojson", currentData);
                }}
              >
                Visualizar perfil longitudinal
              </Button>
            )
          }
        ]
      : []),
    ...(canEdit
      ? [
          {
            key: "edit",
            label: <EditFeatureMode />
          },
          {
            key: "delete",
            label: (
              <Button
                variant="link"
                onClick={() => {
                  Modal.confirm({
                    onOk: deleteFeatureAsync,
                    title: "Excluir registro",
                    content:
                      "Você tem certeza que deseja excluir este registro?",
                    okText: "Excluir",
                    cancelText: "Cancelar"
                  });
                }}
              >
                Excluir registro
              </Button>
            )
          }
        ]
      : [])
  ];

  return (
    <>
      <table className="w-full mb-4">
        <tbody>{getTableProperties(currentData?.properties)}</tbody>
      </table>
      <div className="flex gap-4 justify-between flex-row-reverse sticky bottom-0 bg-background border-t border-dashed border-Secondary-600 pt-2">
        <Dropdown menu={{ items }} placement="bottomRight">
          <div
            className="rounded bg-Primary-50 p-2 text-Primary-600 group-hover:text-Primary-700"
            role="button"
          >
            <FaList />
          </div>
        </Dropdown>

        {!editMode && (
          <Navigation
            totalItems={currentLayer?.data?.features?.length}
            page={index}
            onChange={onChange}
          />
        )}

        {editMode && (
          <Tooltip title="Salvar Edição" placement="topLeft">
            <div
              onClick={save}
              className="rounded bg-Primary-50 p-2 text-Primary-600 group-hover:text-Primary-700"
              role="button"
            >
              <FaRegSave />
            </div>
          </Tooltip>
        )}
      </div>
      <ShowAndEditGeom geojson={currentData} onEdit={editGeom} />
    </>
  );
}

export function ContentCreate(currentLayer: any) {
  const map = useMap();
  const [currentGeom, setCurrentGeom] = useState<any>(null);
  const { actions, createMode, form } = useCreateMode();
  const { getToken } = useKc();

  const EditMode = () => {
    return (
      <Button
        variant="link"
        onClick={() => {
          actions.toggle(false, undefined);
          setCurrentGeom(null);
        }}
      >
        Cancelar
      </Button>
    );
  };

  const items: MenuProps["items"] = [
    ...(currentGeom
      ? [
          {
            key: "locate",
            label: (
              <Button
                variant="link"
                onClick={() => {
                  const c = bbox(currentGeom as any);
                  map.fitBounds(
                    [
                      [c[1], c[0]],
                      [c[3], c[2]]
                    ],
                    { padding: [50, 50], maxZoom: 19 }
                  );
                }}
              >
                Localizar no mapa
              </Button>
            )
          },
          {
            key: "edit",
            label: <EditMode />
          }
        ]
      : [])
  ];

  const feature = form.featureType.featureTypes?.[0];
  const properties = feature.properties;
  const typeName = feature.typeName;
  const nameSpace = form.featureType.targetNamespace;
  const workspace = form.featureType.targetPrefix;

  const { data: layer } = useLayer(form.ctxService);

  const contextForm = useFormContext();

  const save = useCallback(async () => {
    try {
      const xml = insertFeature({
        geojson: {
          geometry: {
            ...currentGeom,
            type: properties.find((p) => p.type.includes("gml:"))?.localType
          },
          type: properties.find((p) => p.type.includes("gml:"))?.localType,
          properties: contextForm.getValues(wfstFormFields)
        },
        typeName,
        properties: contextForm.getValues(wfstFormFields),
        geomPropertyName: properties.find((p) => p.type.includes("gml:"))?.name,
        workspace,
        xmlns: nameSpace!
      });
      const token = getToken();
      const { data } = await proxyClient.post(layer.getMap, xml, {
        headers: {
          "Content-Type": "text/xml",
          Authorization: token ? `Bearer ${getToken()}` : undefined
        }
      });

      if (String(data).includes("ServiceExceptionReport")) {
        const parsed = ContextMapService.parseXml(data);
        message.error(get(parsed, "ServiceExceptionReport.ServiceException"));
        return;
      }

      if (String(data).includes("wfs:SUCCESS")) {
        message.success("Edição realizada com sucesso!");
      }

      actions.toggle(false, undefined);
      contextForm.setValue("identify", {});
      setCurrentGeom(null);
      contextForm.setValue(wfstFormFields, {});

      map.eachLayer(function (layer) {
        if (layer instanceof L.TileLayer.WMS) {
          // Atualiza os parâmetros com timestamp para forçar recarregamento
          if (String(layer.options.layer).includes(typeName))
            layer.setParams({ _refresh: Date.now() });
        }
      });
    } catch (error) {
      message.error("Erro ao salvar edição!");
    }
  }, [
    actions,
    contextForm,
    currentGeom,
    getToken,
    map,
    nameSpace,
    properties,
    typeName,
    workspace
  ]);

  useEffect(() => {
    if (!createMode) return;

    const geomTypeProperty = properties.find((p) => p.type.includes("gml:"));
    const geomType =
      avaliableEdit[
        geomTypeProperty?.localType?.toLowerCase() as keyof typeof avaliableEdit
      ];

    if (!geomType) return message.error("Tipo de geometria não suportado.");

    const geomControl = new L.Draw[geomType as keyof typeof avaliableNames](
      map as L.DrawMap,
      {
        showArea: true,
        showLength: true
      }
    );

    const editableLayers = new L.FeatureGroup();
    map.addLayer(editableLayers);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        geomControl.disable();
        editableLayers.remove();
        setCurrentGeom(null);
        actions.toggle(false, undefined);
      }
    });

    map.on(L.Draw.Event.CREATED, (e) => {
      const layer = e.layer;

      layer.addTo(editableLayers);

      // enable edit
      try {
        layer?.editing?.enable?.();
      } catch (error) {
        console.error("Error enabling editing:", error);
      }

      layer.on("edit", (e: any) => {
        const geom =
          e?.target?.toGeoJSON?.()?.geometry ??
          e?.layer?.toGeoJSON?.()?.geometry;
        setCurrentGeom(geom);
      });

      map.on(L.Draw.Event.EDITMOVE, (e: any) => {
        const geom =
          e?.target?.toGeoJSON?.()?.geometry ??
          e?.layer?.toGeoJSON?.()?.geometry;
        setCurrentGeom(geom);
      });

      map.on(L.Draw.Event.CREATED, (e: any) => {
        const geom =
          e?.target?.toGeoJSON?.()?.geometry ??
          e?.layer?.toGeoJSON?.()?.geometry;
        setCurrentGeom(geom);
      });

      layer.on(L.Draw.Event.EDITMOVE, (e: any) => {
        const geom =
          e?.target?.toGeoJSON?.()?.geometry ??
          e?.layer?.toGeoJSON?.()?.geometry;
        setCurrentGeom(geom);
      });

      const geom = layer.toGeoJSON().geometry;

      setCurrentGeom(geom);

      const geomType = String(geom.type).toLowerCase();
      const geomName = geomTypeProperty?.name ?? "geom";
      const geomToSave = {
        ...geom,
        type: geomType,
        geometry_name: geomName
      };
      actions.geomToSave(geomToSave);
    });

    geomControl.enable();

    return () => {
      editableLayers.remove();
      geomControl.disable();
      map.eachLayer(function (layer) {
        if (layer instanceof L.Draw.Polygon) {
          map.removeLayer(layer);
        }
      });
    };
  }, [actions, createMode, form, map]);

  const propertiesObj = properties.reduce((acc: any, prop: any) => {
    const { name, type, value } = prop;
    if (type.includes("gml:")) return acc;
    const key = name ?? type;
    const val = value ?? prop.defaultValue ?? prop.value ?? "";
    acc[key] = val;
    return acc;
  }, {});

  return (
    <>
      <table className="w-full mb-4">
        <tbody>{getTableProperties(propertiesObj)}</tbody>
      </table>
      <div className="flex gap-4 justify-between flex-row-reverse sticky bottom-0 bg-background border-t border-dashed border-Secondary-600 pt-2">
        {!!items.length && (
          <Dropdown menu={{ items }} placement="bottomLeft">
            <div
              className="rounded bg-Primary-50 p-2 text-Primary-600 group-hover:text-Primary-700"
              role="button"
            >
              <FaList />
            </div>
          </Dropdown>
        )}

        <Tooltip title="Salvar" placement="topLeft">
          <Button onClick={save}>
            <FaRegSave />
          </Button>
        </Tooltip>
      </div>
    </>
  );
}

Content.ContentCreate = ContentCreate;
