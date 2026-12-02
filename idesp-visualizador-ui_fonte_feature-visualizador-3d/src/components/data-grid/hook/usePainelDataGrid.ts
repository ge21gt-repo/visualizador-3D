/* eslint-disable @typescript-eslint/no-explicit-any */
import { create } from "zustand";
import { fromObject, logicalOperators } from "../../../utils/Filter/fromObject";
import filterBuilder from "../../../utils/Filter/FilterBuilder";
import { cqlComparisonOperators } from "../../../utils/Filter/cql";

function handleActive(
    service?: any,
    oldToggle?: string | boolean,
    to?: boolean
): string | boolean {
    // usePainel.setState({ isOpen: false });

    if (JSON.stringify(service) === JSON.stringify(oldToggle) && !to) {
        return false;
    }

    return service;
}

// Chaves do objeto de filtros que não representam um campo da camada.
const RESERVED_FILTER_KEYS = new Set(["map_sync", "client_filters"]);

function toCqlClause(field: string, filter: any): string | null {
    const comparison = filter?.comparison;
    if (!comparison) return null;

    const build = cqlComparisonOperators[comparison as keyof typeof cqlComparisonOperators];
    if (!build) return null;

    if (comparison === "isNull") return `(${build(field, "")})`;
    if (!filter.value) return null;
    if (comparison === "><" && !filter.between) return null;

    return `(${build(field, filter.value, filter.between)})`;
}

export class ReactMapState extends Map {
    setter: any;
    constructor(setter: any) {
        super();
        this.setter = setter;
    }
    delete(service: Record<string, any>) {
        const deleted = super.delete(JSON.stringify(service));
        this.setter({ filters: this });
        return deleted;
    }
    get(service: Record<string, any>) {
        return super.get(JSON.stringify(service));
    }
    set(service: Record<string, any>, value: any) {
        super.set(JSON.stringify(service), value);
        this.setter({ filters: this });
        return this;
    }
    getCqlFilter(service: Record<string, any>) {
        const layerFilterObj = this.get(service);

        if (!layerFilterObj?.map_sync) return "";

        // Dois formatos de filtro convivem no store: os campos gravados na raiz
        // do objeto (tabela WFS) e o `client_filters` (tabela client-side, usada
        // pelas camadas SIMM e pelas camadas WMS sem WFS). Ambos viram CQL, para
        // que "Sincronizar Mapa" funcione em qualquer um dos caminhos.
        const entries: [string, any][] = [
            ...Object.entries(layerFilterObj).filter(
                ([key]) => !RESERVED_FILTER_KEYS.has(key)
            ),
            ...Object.entries(layerFilterObj.client_filters ?? {}),
        ];

        return entries
            .map(([field, filter]) => toCqlClause(field, filter))
            .filter(Boolean)
            .join(" AND ");
    }
    getBodyFilter(service: Record<string, any>) {
        const layerFilterObj = this.get(service);

        const fields = Object.keys(layerFilterObj ?? {});

        if (!fields.length) return "";

        const makeValue = (field: string) => {
            if (layerFilterObj[field].comparison === '><') {
                return [
                    layerFilterObj[field].value,
                    layerFilterObj[field].between,
                ]
            }

            return layerFilterObj[field].value;
        }

        const filters = fields.map((field) => ({
            type: layerFilterObj[field].comparison,
            property: field,
            value: makeValue(field),
        })).filter((filter) => (
            filter.type === '><' ?
                filter.value?.filter?.(Boolean).length === 2 :
                filter.value
        ) && filter.type && filter.property);

        if (!filters.length) return "";

        const filter = fromObject(filterBuilder())({
            type: logicalOperators.and,
            filters,
        })

        return filter;
    }
}

export class OrderBy extends Map {
    key: any;
    constructor() {
        super();
    }

    setField(field: string, order?: string) {
        if (this.has(field)) {
            const currentOrder = this.get(field);
            if ([currentOrder, order].includes("DESC")) {
                this.delete(field);
                return;
            }
            this.set(field, currentOrder === "ASC" ? "DESC" : "ASC");
        } else {
            this.set(field, order === "ASC" ? "DESC" : "ASC");
        }

    }

    getOrderBy() {
        const builder = filterBuilder();

        const fields = Array.from(this.keys()).map((field) => {
            const order = this.get(field);
            return builder.property(field).sort(order);
        });

        if (!fields.length) return null;

        return builder.sort(fields);
    }

    update() {
        this.key = this.getOrderBy();
        usePainelDataGrid.setState((state) => ({
            orderBy: this
        }));
    }

    delete(key: any): boolean {
        const deleted = super.delete(key);
        this.update();
        return deleted;
    }

    set(key: string, value: any) {
        super.set(key, value);
        this.update();
        return this;
    }

}

export const usePainelDataGrid = create<{
    isOpen: string | boolean;
    filters: ReactMapState;
    height: number;
    setHeight: (height: number) => void;
    toggle: (service?: any, to?: boolean) => void;
    service: any;
    orderBy: OrderBy;
}>((set) => ({
    height: 300,
    service: null,
    filters: new ReactMapState(set.bind(set)),
    orderBy: new OrderBy(),
    setHeight: (height: number) => set({ height }),
    isOpen: false,
    toggle: (service, to) => set((state) => ({
        isOpen: handleActive(service, state.isOpen, to),
        service,
    }))
}));
