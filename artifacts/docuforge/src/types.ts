export type ProjectScale = "academic" | "startup" | "enterprise";
export type StructureMode = "strict" | "assistive";

export interface ProjectDetails {
  title: string;
  description: string;
  scale: ProjectScale;
  structureMode: StructureMode;
  customHeadings?: string;
  advancedPrompt?: string;
  apiDetails?: string;
  pageLimit?: number;
}
