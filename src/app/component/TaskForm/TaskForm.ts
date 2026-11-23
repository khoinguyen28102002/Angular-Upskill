import { ChangeDetectorRef, Component, effect, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { CanLeave } from '../../guards/unsaved-changes.guard';
import { TaskStoreService } from '../../services/task-store.service';
@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, ButtonModule, SelectModule],
  templateUrl: './TaskForm.html',
  styleUrls: ['./TaskForm.css']
})
export class TaskForm implements CanLeave {
  readonly taskStoreService = inject(TaskStoreService);
  private readonly router = inject(Router);
  private route = inject(ActivatedRoute);
  readonly taskInfo = this.taskStoreService.taskInfo;
  private loadedTaskId: number | null = null;
  constructor() {
    effect(() => {
      const task = this.taskInfo();
      if (!task || task.id !== this.taskId || this.loadedTaskId === task.id) return;

      this.taskForm.patchValue({
        title: task.title,
        status: task.status,
        description: task.description ?? ''
      }, { emitEvent: false });
      this.isDirty = false;
      this.loadedTaskId = task.id;
    });
  }

  
  isEditForm = false;
  isInvalidForm = true;
  isDirty = false;
  formTitle = this.isEditForm ? 'Edit Task' : 'Add New Task';

  taskId: number | null = null;
  taskForm = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
    }),
    status: new FormControl('', {
      nonNullable: true,
    }),
    description: new FormControl('', {
      nonNullable: true,
    })
  });
  statusOptions = [
    { label: 'To Do', value: 'to-do' },
    { label: 'Blocked', value: 'blocked' },
    { label: 'In Progress', value: 'in-progress' },
    { label: 'Completed', value: 'completed' }
  ];

  ngOnInit() {
    this.taskForm.valueChanges.subscribe(() => {
      this.isDirty = true;
      this.isInvalidForm = !this.taskForm.valid;
    })
    this.route.paramMap.subscribe(params => {
      const taskId = params.get('id');
      if (taskId) {
        this.isEditForm = true;
        this.formTitle = 'Edit Task';
        this.taskId = Number(taskId);
        // Fetch the task details and populate the form
        this.taskStoreService.loadTask(this.taskId);
      }
    });
  }

  get title(){
    return this.taskForm.controls.title;
  }

  get description(){
    return this.taskForm.controls.description;
  }

  hasUnsavedChanges(): boolean {
    return this.isDirty;
  }

  resetForm(): void {
    this.taskForm.setValue({title: '', status: '', description: ''});
  }

  fillExample(): void {
    this.taskForm.patchValue({title: 'Learn Reactive Forms', status: 'to-do', description: 'Learn how to use Angular Reactive Forms.'});
  }

  createTask(task: any): void {
    this.taskStoreService.createTask(task).subscribe({
        next: () => {
          this.isDirty = false;
          this.router.navigate(['/tasks']);
        }
      });
  }

  editTask(task: any): void {
    this.taskStoreService.updateTask({
      ...task,
      id: this.taskId!,
    }).subscribe({
        next: () => {
          this.isDirty = false;
          this.router.navigate(['/tasks']);
        },
      });
  }

  submit(): void {
    if (this.taskStoreService.saving()) return;
    const formControl = this.taskForm.controls;

    const title = formControl.title.value?.trim();
    if (!title) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const taskData = {
      title: trimmedTitle,
      done: formControl.status.value === 'completed',
      status: (formControl.status.value) as 'to-do' | 'blocked' | 'in-progress' | 'completed',
      description: formControl.description.value?.trim() || undefined,
      createdAt: new Date().toISOString()
    };

    if (this.isEditForm) {
      this.editTask(taskData);
    } else {
      this.createTask(taskData);
    }
  }

  onCancel(): void{
    this.router.navigate(['/tasks']);
  }
}
