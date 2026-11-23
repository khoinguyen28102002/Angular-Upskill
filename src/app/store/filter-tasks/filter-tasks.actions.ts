// task.actions.ts
import { createAction, props } from '@ngrx/store';
import { Task } from '../../component/task.model';
import { TaskStatus } from '../../services/task-store.service';

export const loadTasks = createAction(
  '[Task] Load Tasks'
);

export const loadTasksSuccess = createAction(
  '[Task API] Load Tasks Success',
  props<{ tasks: Task[] }>()
);

export const loadTasksFailure = createAction(
  '[Task API] Load Tasks Failure',
  props<{ error: string }>()
);

export const setFilterStatus = createAction(
  '[Task] Set Filter Status: ',
  props<{ status: TaskStatus }>()
);