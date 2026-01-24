import { create } from "zustand";
import type {
  IntentClassificationResult,
  FrameworkSelectorOutput,
  FrameworkSelection,
  PromptIRGenerationOutput,
  FinalPromptConstructorOutput,
  IntentInstance,
} from "@open-prompt/core";

interface GenerationProgress {
  stage1: IntentClassificationResult | null;
  stage2: FrameworkSelectorOutput | null;
  stage3: PromptIRGenerationOutput | null;
  stage4: FinalPromptConstructorOutput | null;
}

type StageStatus = "idle" | "running" | "completed" | "error";

interface StageExecutionStatus {
  stage1: StageStatus;
  stage2: StageStatus;
  stage3: StageStatus;
  stage4: StageStatus;
}

interface GenerationState {
  // Current state
  isGenerating: boolean;
  currentStage: 1 | 2 | 3 | 4 | null;
  progress: GenerationProgress;
  error: string | null;
  executionTime: number | null;

  // Step-by-step navigation state
  viewingStep: 1 | 2 | 3 | 4;
  selectedIntents: IntentInstance[];
  selectedFramework: FrameworkSelection | null;
  stageExecutionStatus: StageExecutionStatus;

  // Actions
  startGeneration: () => void;
  setStage: (stage: 1 | 2 | 3 | 4) => void;
  updateStage1: (data: IntentClassificationResult) => void;
  updateStage2: (data: FrameworkSelectorOutput) => void;
  updateStage3: (data: PromptIRGenerationOutput) => void;
  updateStage4: (data: FinalPromptConstructorOutput) => void;
  setError: (error: string) => void;
  setExecutionTime: (time: number) => void;
  reset: () => void;

  // Step-by-step navigation actions
  setViewingStep: (step: 1 | 2 | 3 | 4) => void;
  setSelectedIntents: (intents: IntentInstance[]) => void;
  toggleIntentSelection: (intent: IntentInstance) => void;
  clearSelectedIntents: () => void;
  setSelectedFramework: (framework: FrameworkSelection | null) => void;
  clearSelectedFramework: () => void;
  setStageStatus: (stage: 1 | 2 | 3 | 4, status: StageStatus) => void;

  // Helper getters
  getMaxCompletedStep: () => 1 | 2 | 3 | 4;
  canNavigateToStep: (step: 1 | 2 | 3 | 4) => boolean;
}

const initialProgress: GenerationProgress = {
  stage1: null,
  stage2: null,
  stage3: null,
  stage4: null,
};

const initialStageExecutionStatus: StageExecutionStatus = {
  stage1: "idle",
  stage2: "idle",
  stage3: "idle",
  stage4: "idle",
};

export const useGenerationStore = create<GenerationState>((set, get) => ({
  // Initial state
  isGenerating: false,
  currentStage: null,
  progress: initialProgress,
  error: null,
  executionTime: null,

  // Step-by-step navigation initial state
  viewingStep: 1,
  selectedIntents: [],
  selectedFramework: null,
  stageExecutionStatus: initialStageExecutionStatus,

  // Actions
  startGeneration: () =>
    set({
      isGenerating: true,
      currentStage: 1,
      progress: initialProgress,
      error: null,
      executionTime: null,
      viewingStep: 1,
      selectedIntents: [],
      stageExecutionStatus: {
        ...initialStageExecutionStatus,
        stage1: "running",
      },
    }),

  setStage: (stage) => set({ currentStage: stage }),

  updateStage1: (data) =>
    set((state) => ({
      progress: { ...state.progress, stage1: data },
      currentStage: 1, // Stay at stage 1 until user makes selection
      stageExecutionStatus: {
        ...state.stageExecutionStatus,
        stage1: "completed",
      },
      isGenerating: false, // Stop generating, wait for user selection
    })),

  updateStage2: (data) =>
    set((state) => ({
      progress: { ...state.progress, stage2: data },
      currentStage: 2,
      stageExecutionStatus: {
        ...state.stageExecutionStatus,
        stage2: "completed",
      },
      viewingStep: 2,
      isGenerating: false, // Stop after stage 2 for now
    })),

  updateStage3: (data) =>
    set((state) => ({
      progress: { ...state.progress, stage3: data },
      currentStage: 3,
      stageExecutionStatus: {
        ...state.stageExecutionStatus,
        stage3: "completed",
      },
      viewingStep: 3,
      isGenerating: false,
    })),

  updateStage4: (data) =>
    set((state) => ({
      progress: { ...state.progress, stage4: data },
      currentStage: 4,
      isGenerating: false,
      stageExecutionStatus: {
        ...state.stageExecutionStatus,
        stage4: "completed",
      },
      viewingStep: 4,
    })),

  setError: (error) =>
    set((state) => ({
      error,
      isGenerating: false,
      // Mark current running stage as error
      stageExecutionStatus: {
        ...state.stageExecutionStatus,
        ...(state.stageExecutionStatus.stage1 === "running" && {
          stage1: "error",
        }),
        ...(state.stageExecutionStatus.stage2 === "running" && {
          stage2: "error",
        }),
        ...(state.stageExecutionStatus.stage3 === "running" && {
          stage3: "error",
        }),
        ...(state.stageExecutionStatus.stage4 === "running" && {
          stage4: "error",
        }),
      },
    })),

  setExecutionTime: (time) => set({ executionTime: time }),

  reset: () =>
    set({
      isGenerating: false,
      currentStage: null,
      progress: initialProgress,
      error: null,
      executionTime: null,
      viewingStep: 1,
      selectedIntents: [],
      selectedFramework: null,
      stageExecutionStatus: initialStageExecutionStatus,
    }),

  // Step-by-step navigation actions
  setViewingStep: (step) => {
    const state = get();
    if (state.canNavigateToStep(step)) {
      set({ viewingStep: step });
    }
  },

  setSelectedIntents: (intents) => set({ selectedIntents: intents }),

  toggleIntentSelection: (intent) =>
    set((state) => {
      const isSelected = state.selectedIntents.some(
        (i) =>
          i.intentType === intent.intentType &&
          i.reasoning === intent.reasoning,
      );
      if (isSelected) {
        return {
          selectedIntents: state.selectedIntents.filter(
            (i) =>
              !(
                i.intentType === intent.intentType &&
                i.reasoning === intent.reasoning
              ),
          ),
        };
      } else {
        return {
          selectedIntents: [...state.selectedIntents, intent],
        };
      }
    }),

  clearSelectedIntents: () => set({ selectedIntents: [] }),

  setSelectedFramework: (framework) => set({ selectedFramework: framework }),

  clearSelectedFramework: () => set({ selectedFramework: null }),

  setStageStatus: (stage, status) =>
    set((state) => ({
      stageExecutionStatus: {
        ...state.stageExecutionStatus,
        [`stage${stage}`]: status,
      },
      isGenerating: status === "running",
    })),

  // Helper getters
  getMaxCompletedStep: () => {
    const state = get();
    if (state.stageExecutionStatus.stage4 === "completed") return 4;
    if (state.stageExecutionStatus.stage3 === "completed") return 3;
    if (state.stageExecutionStatus.stage2 === "completed") return 2;
    if (state.stageExecutionStatus.stage1 === "completed") return 1;
    return 1;
  },

  canNavigateToStep: (step) => {
    const state = get();
    const maxCompleted = state.getMaxCompletedStep();
    return step >= 1 && step <= maxCompleted;
  },
}));
