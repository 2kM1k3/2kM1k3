export type SourceKind = "file" | "paste" | "youtube";

export interface ExtractResult {
  text: string;
  sourceTitle: string;
  sourceKind: SourceKind;
  warning?: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface OralQuestion {
  question: string;
  idealAnswerPoints: string[];
  followUp?: string;
}

export interface StudyMethod {
  name: string;
  reasoning: string;
  howTo: string[];
}

export interface StudyPack {
  subject: string;
  chapter: string;
  sourceTitle: string;
  summary: string;
  recommendedMethod: StudyMethod;
  keyTopics: string[];
  notes: string;
  flashcards: Flashcard[];
  oralQuestions: OralQuestion[];
}

export interface SavedStudyPack extends StudyPack {
  id: string;
  createdAt: string;
}
