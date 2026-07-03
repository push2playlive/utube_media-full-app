export type SnippetCategory = 'web' | 'algorithms' | 'scripting' | 'devops' | 'database';

export interface SnippetPerformance {
  complexity: string; // e.g., "O(1)", "O(N log N)"
  sizeBytes: number;
  speedMs?: number; // Simulated run time in ms
}

export interface SnippetComment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  timestamp: string;
  likes: number;
  isLiked?: boolean;
}

export interface CodeSnippet {
  id: string;
  title: string;
  description: string;
  code: string;
  language: string; // 'javascript' | 'typescript' | 'python' | 'rust' | 'css' | 'go'
  category: SnippetCategory;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  upvotes: number;
  views: number;
  copies: number;
  author: {
    name: string;
    avatar: string;
    verified: boolean;
  };
  performance: SnippetPerformance;
  tags: string[];
  comments: SnippetComment[];
  isFavorite?: boolean;
  isUpvoted?: boolean;
  date: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  avatar: string;
  message: string;
  timestamp: string;
  role?: 'developer' | 'moderator' | 'creator';
  languageBadge?: string; // Optional indicator of user's specialty
}

export interface TrendingAuthor {
  name: string;
  avatar: string;
  snippetsCount: number;
  totalStars: number;
  rank: number;
  isLive?: boolean;
}

export interface CreatorStats {
  totalViews: number;
  totalStars: number;
  totalCopies: number;
  activeCampaigns: number;
  monthlyEarnings: number;
  treeSize: number; // Tier network size
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'copy';
}

import { BlueprintFile, CodeBlueprint } from './types/blueprint';
export type { BlueprintFile, CodeBlueprint };

export const BLUEPRINT_JSON_SCHEMA = {
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "CodeBlueprint",
  description: "A cohesive multi-file code blueprint including dependency specifications, files map, and entry point metadata.",
  type: "object",
  required: ["id", "title", "description", "entryPoint", "language", "dependencies", "files"],
  properties: {
    id: {
      type: "string",
      format: "uuid",
      description: "Unique identifier for the blueprint"
    },
    title: {
      type: "string",
      description: "Human-readable title of the code blueprint"
    },
    description: {
      type: "string",
      description: "Detailed summary of what the multi-file blueprint accomplishes"
    },
    entryPoint: {
      type: "string",
      description: "The primary file path which triggers/boots the blueprint execution",
      default: "src/main.ts"
    },
    language: {
      type: "string",
      description: "The primary programming language of the codebase",
      enum: ["typescript", "javascript", "python", "rust", "css", "go"]
    },
    dependencies: {
      type: "object",
      description: "Key-value pair mapping package names to version ranges",
      additionalProperties: {
        type: "string"
      }
    },
    files: {
      type: "array",
      description: "The collection of physical workspace files constituting the blueprint",
      items: {
        type: "object",
        required: ["path", "content", "language"],
        properties: {
          path: {
            type: "string",
            description: "The workspace-relative file path",
            pattern: "^[a-zA-Z0-9_\\-\\./]+$"
          },
          content: {
            type: "string",
            description: "The raw file text content"
          },
          language: {
            type: "string",
            description: "Programming language used in this file"
          }
        }
      }
    },
    tags: {
      type: "array",
      items: {
        type: "string"
      }
    },
    date: {
      type: "string",
      format: "date"
    }
  }
};
