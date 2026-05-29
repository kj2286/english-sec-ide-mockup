export type PanelId =
  | 'explorer'
  | 'search'
  | 'generate'
  | 'presets'
  | 'market'
  | 'students';

export type ContentKind =
  | 'mockExam'
  | 'passageAnalysis'
  | 'workbook'
  | 'vocabulary'
  | 'miniBook';

export interface ContentNode {
  id: string;
  name: string;
  kind: ContentKind | 'reference' | 'folder';
  icon: string;
  children?: ContentNode[];
}

export interface Project {
  id: string;
  name: string;
  school: string;
  grade: number;
  exam: string;
  tree: ContentNode[];
}

export type TabKind =
  | 'welcome'
  | 'content'
  | 'wizard'
  | 'classList'
  | 'roster'
  | 'testList'
  | 'testCreate'
  | 'testDetail'
  | 'reportList'
  | 'reportPreview'
  | 'sendList';

export interface Tab {
  id: string;
  title: string;
  icon: string;
  kind: TabKind;
  dirty?: boolean;
  payload?: Record<string, unknown>;
}
