import { createFeatureSelector, createSelector } from "@ngrx/store";
import { TaskState } from "./filter-tasks.reducer";
import { TaskStatus } from "../../services/task-store.service";

export const selectTaskState =
  createFeatureSelector<TaskState>('tasks');

export const selectAllTasks = createSelector(
  selectTaskState,
  state => state.tasks
);

export const selectCompletedTasks = createSelector(
  selectAllTasks,
  tasks => tasks.filter(task => task.status === 'completed')
);

export const selectLoading = createSelector(
  selectTaskState,
  state => state.loading
);

export const selectFilterStatus = createSelector(
  selectTaskState,
  state => state.filterStatus
);

export const selectFilteredTasks = createSelector(
  selectAllTasks,
  selectFilterStatus,
  (tasks, status) =>
    tasks.filter(task =>
      status === 'all' || task.status === status
    )
);