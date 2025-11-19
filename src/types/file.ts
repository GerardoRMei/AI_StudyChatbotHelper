export type StudyFileType = "pdf" | "doc" | "txt" | "other";

export interface StudyFile {
  id: string;
  name: string;
  type: StudyFileType;
}
