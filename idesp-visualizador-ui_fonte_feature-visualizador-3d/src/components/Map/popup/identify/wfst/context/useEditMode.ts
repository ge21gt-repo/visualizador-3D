import { create } from "zustand";

interface EditModeActions {
    toggle: (editMode?: boolean) => void;
    geomToSave: (geom: string) => void;
}

interface EditModeState {
    editMode: boolean;
    geomToSave: string | undefined;
    actions: EditModeActions;
}

interface CreateModeActions {
    toggle: (createMode: boolean | undefined, form: any) => void;
    geomToSave: (geom: string) => void;
}

interface CreateModeState {
    createMode: boolean;
    form: any;
    geomToSave: string | undefined;
    actions: CreateModeActions;
}

type EditSet = (partial: EditModeState | Partial<EditModeState> | ((state: EditModeState) => EditModeState | Partial<EditModeState>), replace?: boolean | undefined) => void

type CreateSet = (partial: CreateModeState | Partial<CreateModeState> | ((state: CreateModeState) => CreateModeState | Partial<CreateModeState>), replace?: boolean | undefined) => void

function toggleEdit(editMode: boolean | undefined, set: EditSet) {
    useCreateMode.setState({ createMode: false, geomToSave: undefined });
    set((state) => ({
        editMode: editMode !== undefined ? editMode : !state.editMode,
        geomToSave: undefined
    }));
}

function toggleCreate(createMode: boolean | undefined, form: any, set: CreateSet) {
    useEditMode.setState({ editMode: false, geomToSave: undefined });
    set((state) => ({
        form,
        createMode: createMode !== undefined ? createMode : !state.createMode,
        geomToSave: undefined
    }));
}

function geomToSave(geom: string, set: EditSet | CreateSet) {
    set({ geomToSave: geom });
}

export const useEditMode = create<EditModeState>((set) => ({
    editMode: false,
    geomToSave: undefined,
    actions: {
        toggle: (editMode) => toggleEdit(editMode, set),
        geomToSave: (geom: string) => geomToSave(geom, set),
    }
}));

export const useCreateMode = create<CreateModeState>((set) => ({
    createMode: false,
    form: undefined,
    geomToSave: undefined,
    actions: {
        toggle: (createMode, form) => toggleCreate(createMode, form, set),
        geomToSave: (geom: string) => geomToSave(geom, set),
    }
}));