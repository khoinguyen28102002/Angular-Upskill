import { ChangeDetectorRef, Component, computed, effect, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { TaskItem } from '../TaskItem/TaskItem';
import { Task } from '../task.model';
import { Router } from '@angular/router';
import { TaskService } from '../../services/task.service';
import { catchError, combineLatest, debounceTime, distinctUntilChanged, finalize, of, Subject, switchMap } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { RadioButtonModule } from 'primeng/radiobutton';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

type TaskStatus = 'all' | 'to-do' | 'blocked' | 'in-progress' | 'completed';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [TaskItem, RadioButtonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './TaskList.html',
  styleUrls: ['./TaskList.css']
})
export class TaskList {
  private readonly taskService = inject(TaskService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  
  @Input() disabled = false;
  @Output() toggle = new EventEmitter<number>();
  @Output() taskSelected = new EventEmitter<number>();

  constructor() {
    effect(() => {
      this.totalTasks.set(this.filteredTasks().length);
      this.completedTasks.set(this.filteredTasks().filter(task => task.done).length);
      localStorage.setItem('filterStatus', this.filterStatus());      
    });
    this.filterStatus.set(localStorage.getItem('filterStatus') as TaskStatus || 'all');
  }

  isLoading = true;
  isSavingChanges = false;
  errorMessage = '';

  searchTerm = signal<string>('');
  refersh$ = new Subject<void>();
  tasks = toSignal(
    combineLatest([
      toObservable(this.searchTerm).pipe(
        debounceTime(300),
        distinctUntilChanged(),
      ),
      this.refersh$.pipe()
    ]).pipe(
      switchMap(([term]) => {
        return this.taskService.searchTasks(term).pipe(
          catchError((error: HttpErrorResponse) => {
            this.setError(error);
            return of([]);
          }),
          finalize(() => {
            this.isLoading = false;
            this.changeDetector.markForCheck();
          })
        );
      })
    ),
    {initialValue: []}
  )

  totalTasks = signal<number>(0);
  completedTasks = signal<number>(0);
  pendingTasks = computed(() => this.totalTasks() - this.completedTasks());

  filterStatus = signal<TaskStatus>('all');


  filteredTasks = computed(() => {
    const results = this.tasks().filter(task => {
      if (this.filterStatus() === 'all') return true;
      return task.status === this.filterStatus();
    });
    return results;
  });

  ngOnInit(){
    this.loadTasks();
  }
  createTask(): void{
    this.router.navigate(['tasks/new']);
  }
  
  loadTasks(): void {
    this.isLoading = true;
    this.errorMessage = '';
    // this.taskService.getTasks()
    //   .pipe(finalize(() => {
    //     this.isLoading = false;
    //     this.changeDetector.markForCheck();
    //   }))
    //   .subscribe({
    //     next: (tasks) => {
    //       this.tasks.set(tasks);
    //       console.log('Tasks loaded:', this.tasks());
    //     },
    //     error: (error: HttpErrorResponse) => this.setError(error)
    //   });
    this.refersh$.next();
  }

  onToggle(taskId: number): void {
    if (this.isSavingChanges) return;

    const task = this.tasks().find(({ id }) => id === taskId);
    if (!task) return;

    this.isSavingChanges = true;
    this.errorMessage = '';
    this.taskService.updateTask({ ...task, done: !task.done })
      .pipe(finalize(() => {
        this.isSavingChanges = false;
        this.changeDetector.markForCheck();
      }))
      .subscribe({
        next: () => this.refersh$.next(),
        error: (error: HttpErrorResponse) => this.setError(error)
      });
  }
  
  onClick(taskId: number): void {
    this.router.navigate([`tasks/${taskId}`]);
  }

  private setError(error: unknown): void {
    this.errorMessage = error instanceof HttpErrorResponse
      ? error.status === 0
        ? 'Unable to reach the task server. Make sure the API is running on port 3000.'
        : `The task request failed (HTTP ${error.status}).`
      : 'An unexpected error occurred while communicating with the task server.';
  }

}
