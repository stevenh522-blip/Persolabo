import { create } from "zustand";

export interface Competitor {
  name: string;
  features: string;
}

export interface Inputs {
  age: string;
  gender: string;
  nationality: string;
  category: string;
  product: string;
  problem: string;
  count: number;
  competitors: Competitor[];
}

export interface OceanData {
  O: number; O_n: string;
  C: number; C_n: string;
  E: number; E_n: string;
  A: number; A_n: string;
  N: number; N_n: string;
}

export interface HiddenData {
  current_solution: string;
  frustration: string;
  switch_trigger: string;
  real_price: string;
  contradictions: string[];
  churn: string;
  onboarding: string;
  competitor_exp: string;
  jtbd_functional: string;
  jtbd_emotional: string;
  jtbd_social: string;
}

export interface Persona {
  name: string;
  age: number;
  gender: string;
  nationality: string;
  location: string;
  job: string;
  income: string;
  traits: string[];
  pain_points: string[];
  goals: string[];
  quote: string;
  routine: string;
  innovator_type: string;
  ocean: OceanData;
  hidden: HiddenData;
  detail?: Record<string, unknown>;
}

export type Message = {
  role: "user" | "assistant";
  content: string;
};

export type Screen = "input" | "generating" | "persona" | "interview";
export type ViewTab = "single" | "all" | "analysis";

interface PersonaStore {
  // 화면 상태
  screen: Screen;
  setScreen: (screen: Screen) => void;

  // 입력값
  inputs: Inputs;
  setInputs: (inputs: Partial<Inputs>) => void;
  setCompetitor: (index: number, key: keyof Competitor, value: string) => void;
  addCompetitor: () => void;

  // 페르소나
  personas: Persona[];
  setPersonas: (personas: Persona[]) => void;
  updatePersona: (index: number, persona: Partial<Persona>) => void;

  // 인터뷰
  currentIdx: number;
  setCurrentIdx: (idx: number) => void;
  histories: Record<number, Message[]>;
  addMessage: (personaIdx: number, message: Message) => void;
  clearHistories: () => void;

  // UI 상태
  viewTab: ViewTab;
  setViewTab: (tab: ViewTab) => void;
  checkedPersonas: number[];
  setCheckedPersonas: (checked: number[]) => void;
  toggleCheckedPersona: (idx: number) => void;
  showHidden: number | null;
  setShowHidden: (idx: number | null) => void;
  editMode: boolean;
  setEditMode: (mode: boolean) => void;
  genStatus: string;
  setGenStatus: (status: string) => void;
  error: string;
  setError: (error: string) => void;

  // 분석
  analysisText: string;
  setAnalysisText: (text: string) => void;

  // 리셋
  reset: () => void;
}

const defaultInputs: Inputs = {
  age: "",
  gender: "",
  nationality: "",
  category: "",
  product: "",
  problem: "",
  count: 3,
  competitors: [{ name: "", features: "" }],
};

export const usePersonaStore = create<PersonaStore>((set) => ({
  screen: "input",
  setScreen: (screen) => set({ screen }),

  inputs: defaultInputs,
  setInputs: (inputs) =>
    set((state) => ({ inputs: { ...state.inputs, ...inputs } })),
  setCompetitor: (index, key, value) =>
    set((state) => {
      const competitors = [...state.inputs.competitors];
      competitors[index] = { ...competitors[index], [key]: value };
      return { inputs: { ...state.inputs, competitors } };
    }),
  addCompetitor: () =>
    set((state) => ({
      inputs: {
        ...state.inputs,
        competitors: [...state.inputs.competitors, { name: "", features: "" }],
      },
    })),

  personas: [],
  setPersonas: (personas) => set({ personas }),
  updatePersona: (index, persona) =>
    set((state) => {
      const personas = [...state.personas];
      personas[index] = { ...personas[index], ...persona };
      return { personas };
    }),

  currentIdx: 0,
  setCurrentIdx: (idx) => set({ currentIdx: idx }),
  histories: {},
  addMessage: (personaIdx, message) =>
    set((state) => ({
      histories: {
        ...state.histories,
        [personaIdx]: [...(state.histories[personaIdx] || []), message],
      },
    })),
  clearHistories: () => set({ histories: {} }),

  viewTab: "single",
  setViewTab: (tab) => set({ viewTab: tab }),
  checkedPersonas: [],
  setCheckedPersonas: (checked) => set({ checkedPersonas: checked }),
  toggleCheckedPersona: (idx) =>
    set((state) => ({
      checkedPersonas: state.checkedPersonas.includes(idx)
        ? state.checkedPersonas.filter((i) => i !== idx)
        : [...state.checkedPersonas, idx],
    })),
  showHidden: null,
  setShowHidden: (idx) => set({ showHidden: idx }),
  editMode: false,
  setEditMode: (mode) => set({ editMode: mode }),
  genStatus: "",
  setGenStatus: (status) => set({ genStatus: status }),
  error: "",
  setError: (error) => set({ error }),

  analysisText: "",
  setAnalysisText: (text) => set({ analysisText: text }),

  reset: () =>
    set({
      screen: "input",
      personas: [],
      histories: {},
      currentIdx: 0,
      checkedPersonas: [],
      showHidden: null,
      editMode: false,
      analysisText: "",
      error: "",
    }),
}));