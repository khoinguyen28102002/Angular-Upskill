// task.effects.ts
import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { TaskService } from '../../services/task.service';
import * as TaskActions from './filter-tasks.actions'

@Injectable()
export class TaskEffects {
  private readonly actions$ = inject(Actions);
  private readonly taskService = inject(TaskService);

  readonly loadTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TaskActions.loadTasks),

      switchMap(() =>
        this.taskService.getTasks().pipe(
          map(tasks =>
            TaskActions.loadTasksSuccess({ tasks })
          ),

          catchError(error =>
            of(TaskActions.loadTasksFailure({
              error: error.message
            }))
          )
        )
      )
    )
  );
}