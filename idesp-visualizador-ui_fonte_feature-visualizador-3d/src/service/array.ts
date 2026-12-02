export class ArrayUtil {
    static reorder<T>({ list, origem, destino }: {
        list: Array<T>;
        origem: number;
        destino: number;
    }): Array<T> {
        const item: Array<T> = list.splice(origem, 1)
        list.splice(destino, 0, item[0]);
        return list;
    }
    static replace<T>({ list, item, destino }: {
        list: Array<T>;
        item: T;
        destino: number;
    }) {
        list[destino] = item;
        return list;
    }
    static remove<T>({ list, local }: {
        list: Array<T>;
        local: number;
    }){
        // const item: Array<T> = 
        list.splice(local, 1)
        return list;
    }
    static addToIndex<T>({ list, item, destino }: {
        list: Array<T>;
        item: T;
        destino: number;
    }) {
        list.splice(destino, 0, item);
        return list;
    }
}