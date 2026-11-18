import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { NewTask, Task } from '../component/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly tasksUrl = 'http://localhost:3000/tasks';

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.tasksUrl);
  }

  getTaskById(id: number | string): Observable<Task> {
    return this.http.get<Task>(`${this.tasksUrl}/${id}`);
  }

  searchTasks(term: string): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.tasksUrl}?q=${term}`);
  }

  createTask(task: NewTask): Observable<Task> {
    return this.http.post<Task>(this.tasksUrl, task);
  }

  updateTask(task: Task): Observable<Task> {
    return this.http.put<Task>(`${this.tasksUrl}/${task.id}`, task);
  }
}
