export interface BlueprintFile {
  path: string;
  content: string;
  language: string;
}

export interface CodeBlueprint {
  id: string;
  title: string;
  description: string;
  entryPoint: string;
  language: string;
  dependencies: Record<string, string>;
  files: BlueprintFile[];
  author: {
    name: string;
    avatar: string;
    verified: boolean;
  };
  tags: string[];
  date: string;
}
