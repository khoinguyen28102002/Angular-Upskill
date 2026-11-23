import { createReducer, on } from '@ngrx/store';
import { Task } from '../../component/task.model';
import * as TaskActions from './filter-tasks.actions'
import { TaskStatus } from '../../services/task-store.service';

export interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  filterStatus: TaskStatus;
}

export const initialState: TaskState = {
  tasks: [],
  loading: false,
  error: null,
  filterStatus: 'all'
};

export const taskReducer = createReducer(
  initialState,

  on(TaskActions.loadTasks, state => ({
    ...state,
    loading: true
  })),

  on(TaskActions.loadTasksSuccess, (state, { tasks }) => ({
    ...state,
    tasks,
    loading: false
  })),

  on(TaskActions.setFilterStatus, (state, { status }) => ({
    ...state,
    filterStatus: status
  }))
);