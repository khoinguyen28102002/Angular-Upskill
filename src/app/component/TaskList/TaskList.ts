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
import { TaskStatus, TaskStoreService } from '../../services/task-store.service';
import { Store } from '@ngrx/store';
import { selectFilteredTasks, selectFilterStatus } from '../../store/filter-tasks/filter-tasks.selectors';
import * as TaskActions from '../../store/filter-tasks/filter-tasks.actions'


@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [TaskItem, RadioButtonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './TaskList.html',
  styleUrls: ['./TaskList.css']
})
export class TaskList {
  readonly taskStoreService = inject(TaskStoreService);
  readonly task_store_service = inject(Store);
  private readonly router = inject(Router);
  
  @Input() disabled = false;
  @Output() toggle = new EventEmitter<number>();
  @Output() taskSelected = new EventEmitter<number>();

  constructor() {
    this.taskStoreService.setFilterStatus(localStorage.getItem('filterStatus') as TaskStatus || 'all');
  }

  readonly filterStatus = this.task_store_service.selectSignal(selectFilterStatus);
  readonly tasks = this.task_store_service.selectSignal(selectFilteredTasks);
  readonly searchTerm = this.taskStoreService.searchTerm;

  readonly isLoading = this.taskStoreService.loading;
  readonly errorMessage = this.taskStoreService.error;
  readonly isSavingChanges = this.taskStoreService.saving;

  ngOnInit(){
    this.task_store_service.dispatch(TaskActions.loadTasks());
  }

  onFilterChange(status: TaskStatus){
    this.task_store_service.dispatch(TaskActions.setFilterStatus({status}));
  }
  createTask(): void{
    this.router.navigate(['tasks/new']);
  }

  loadTasks(): void {
    this.taskStoreService.loadTasks();
  }

  onToggle(taskId: number): void {
    this.taskStoreService.toggleTaskStatus(taskId);
  }
  
  onClick(taskId: number): void {
    this.router.navigate([`tasks/${taskId}`]);
  }

}
