import { APP_DATA } from "../constants/constants";

export interface FilterField {
  key: string;
  label: string;
  type: 'select' | 'text';
  options?: any[];
  bindLabel?: string;
  bindValue?: string;
}

//Admin Portal
export const adminResourcesFilters: FilterField[] = [
  { key: 'board_id', label: 'All Boards', type: 'select', options: [], bindValue: 'id', bindLabel: 'name' },
  { key: 'level_id', label: 'All Levels', type: 'select', options: [], bindValue: 'id', bindLabel: 'level_name' },
  { key: 'subject_id', label: 'All Subjects', type: 'select', options: [], bindValue: 'id', bindLabel: 'subject_name' },
  { key: 'resource_type', label: 'All Resource Types', type: 'select', options: APP_DATA.resourceTypes, bindValue: 'value', bindLabel: 'text' },
  { key: 'searchText', label: 'Search resources', type: 'text' }
];

export const adminStudentsFilters: FilterField[] = [
  { key: 'board_id', label: 'All Boards', type: 'select', options: [], bindValue: 'id', bindLabel: 'name' },
  { key: 'level_id', label: 'All Levels', type: 'select', options: [], bindValue: 'id', bindLabel: 'level_name' },
  { key: 'subscription', label: 'All Subscriptions', type: 'select', options: APP_DATA.subscriptions, bindValue: 'value', bindLabel: 'text' },
  { key: 'status', label: 'All Statuses', type: 'select', options: APP_DATA.statuses, bindValue: 'value', bindLabel: 'text' },
  { key: 'searchText', label: 'Search students', type: 'text' }
];

export const adminAIProcessingFilters: FilterField[] = [
  { key: 'board_id', label: 'All Boards', type: 'select', options: [], bindValue: 'id', bindLabel: 'name' },
  { key: 'level_id', label: 'All Levels', type: 'select', options: [], bindValue: 'id', bindLabel: 'level_name' },
  { key: 'subject_id', label: 'All Subjects', type: 'select', options: [], bindValue: 'id', bindLabel: 'subject_name' },
  { key: 'difficulty_level', label: 'All Difficulties', type: 'select', options: APP_DATA.difficultyLevels, bindLabel: 'text', bindValue: 'value' },
  { key: 'searchText', label: 'Search exams', type: 'text' }
];

//Student Portal

export const aiPracticeFilters: FilterField[] = [
  { key: 'subject_id', label: 'All Subjects', type: 'select', options: [], bindValue: 'id', bindLabel: 'subject_name' },
  { key: 'difficulty_level', label: 'All Difficulties', type: 'select', options: APP_DATA.difficultyLevels, bindLabel: 'text', bindValue: 'value' },
  { key: 'exam_viewed', label: 'All Status', type: 'select', options: APP_DATA.viewStatuses, bindLabel: 'text', bindValue: 'value' },
  // { key: 'searchText', label: 'Search practice', type: 'text' }
];

export const mockExamFilters: FilterField[] = [
  { key: 'subject_id', label: 'All Subjects', type: 'select', options: [], bindValue: 'id', bindLabel: 'subject_name' },
  { key: 'difficulty_level', label: 'All Difficulties', type: 'select', options: APP_DATA.difficultyLevels, bindLabel: 'text', bindValue: 'value' },
  { key: 'exam_viewed', label: 'All Status', type: 'select', options: APP_DATA.viewStatuses, bindLabel: 'text', bindValue: 'value' },
  // { key: 'searchText', label: 'Search exams', type: 'text' }
];

export const studentResourcesFilters: FilterField[] = [
  { key: 'board_id', label: 'All Boards', type: 'select', options: [], bindValue: 'id', bindLabel: 'name' },
  { key: 'level_id', label: 'All Levels', type: 'select', options: [], bindValue: 'id', bindLabel: 'level_name' },
  { key: 'subject_id', label: 'All Subjects', type: 'select', options: [], bindValue: 'id', bindLabel: 'subject_name' },
  { key: 'searchText', label: 'Search resources', type: 'text' }
];