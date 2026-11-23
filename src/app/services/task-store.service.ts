import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { NewTask, Task } from '../component/task.model';
import { TaskService } from './task.service';
import { catchError, combineLatest, debounceTime, distinctUntilChanged, finalize, Observable, of, Subject, switchMap } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

export type TaskStatus = 'all' | 'to-do' | 'blocked' | 'in-progress' | 'completed';

@Injectable({providedIn: 'root'})

export class TaskStoreService {
  private readonly taskApi = inject(TaskService);

  private readonly _tasks = signal<Task[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _saving = signal(false);
  private readonly _filterStatus = signal<TaskStatus>('all');
  private readonly _searchTerm = signal<string>('');
  private readonly _taskInfo = signal<Task | null>(null);

  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly filterStatus = this._filterStatus.asReadonly();
  readonly searchTerm = this._searchTerm.asReadonly();
  readonly taskInfo = this._taskInfo.asReadonly();

  constructor() {
    effect(() => {
      console.log('TaskInfo changed:', this._taskInfo());
    });
  }

  private readonly refresh$ = new Subject<void>();

  private readonly tasks = toSignal(
    combineLatest([
      toObservable(this.searchTerm).pipe(
        debounceTime(300),
        distinctUntilChanged(),
      ),
      this.refresh$.pipe()
    ]).pipe(
      switchMap(([term]) => {
        return this.taskApi.searchTasks(term).pipe(
          catchError((error: HttpErrorResponse) => {
            this.setError(error);
            return of([]);
          }),
          finalize(() => {
            this._loading.set(false);
          })
        );
      })
    ),
    { initialValue: [] });

  readonly filteredTasks = computed(() => {
    const status = this._filterStatus();

    return this.tasks().filter(task => 
        status === 'all' || task.status === status);
  });
  readonly totalTasks = computed(() => this.filteredTasks().length);
  readonly completedTasks = computed(() => this.filteredTasks().filter(task => task.done).length)
  readonly pendingTasks = computed(() => this.totalTasks() - this.completedTasks());

  setFilterStatus(status: TaskStatus): void {
    this._filterStatus.set(status);
    localStorage.setItem('filterStatus', status);
  }

  setSearchTerm(term: string): void {
    this._searchTerm.set(term);
  }


  loadTasks(): void {
    this._loading.set(true);
    this._error.set(null);
    this.refresh$.next();
  }

  loadTask(id: number): void {
    this._loading.set(true);
    this._error.set(null);
    this.taskApi.getTaskById(id)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (task) => {
          console.log('Fetched task:', task);
          this._taskInfo.set(task);
        },
        error: (error) => {
          this.setError(error);
        }
      });
  }

  toggleTaskStatus(taskId: number): void {
    if(this._saving()) return;

    const task = this.tasks().find(t => t.id === taskId);
    if(!task) return;

    this._saving.set(true);
    this._error.set(null);
    this.taskApi.updateTask({...task, done: !task.done, status: !task.done ? 'completed' : 'to-do'})
    .pipe(finalize(() => this._saving.set(false)))
    .subscribe({
      next: () => {
        this.loadTasks();
      },
      error: (error) => {
        this.setError(error);
      }
    });
  }

  createTask(task: NewTask): Observable<Task | null> {
    if(this._saving()) return of(null);
    this._saving.set(true);
    this._error.set(null);
    return this.taskApi.createTask(task)
    .pipe(
      finalize(() => this._saving.set(false)),
      catchError((error: HttpErrorResponse) => {
        this.setError(error);
        return of(null);
      })
    );
  }

  updateTask(task: Task): Observable<Task | null> {
    if(this._saving()) return of(null);
    this._saving.set(true);
    this._error.set(null);
    return this.taskApi.updateTask(task)
    .pipe( 
      finalize(() => this._saving.set(false)),
      catchError((error: HttpErrorResponse) => {
        this.setError(error);
        return of(null);
      })
    );
  }

  private setError(error: unknown): void {
    const errorMessage = error instanceof HttpErrorResponse
      ? error.status === 0
        ? 'Unable to reach the task server. Make sure the API is running on port 3000.'
        : `The task request failed (HTTP ${error.status}).`
      : 'An unexpected error occurred while communicating with the task server.';
    this._error.set(errorMessage);
  }
}