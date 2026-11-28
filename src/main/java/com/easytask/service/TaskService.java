package com.easytask.service;

import com.easytask.dto.StatsResponse;
import com.easytask.dto.TaskRequest;
import com.easytask.dto.TaskResponse;
import com.easytask.entity.Task;
import com.easytask.entity.TaskStatus;
import com.easytask.exception.TaskNotFoundException;
import com.easytask.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class TaskService {

    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> findAll() {
        return repository.findAllByOrderByCreatedAtDesc().stream().map(TaskResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public TaskResponse findById(Long id) {
        return TaskResponse.from(getOrThrow(id));
    }

    public TaskResponse create(TaskRequest req) {
        Task task = new Task();
        apply(task, req);
        return TaskResponse.from(repository.save(task));
    }

    public TaskResponse update(Long id, TaskRequest req) {
        Task task = getOrThrow(id);
        apply(task, req);
        return TaskResponse.from(repository.save(task));
    }

    public void delete(Long id) {
        repository.delete(getOrThrow(id));
    }

    @Transactional(readOnly = true)
    public StatsResponse stats() {
        return new StatsResponse(
                repository.count(),
                repository.countByStatus(TaskStatus.TODO),
                repository.countByStatus(TaskStatus.IN_PROGRESS),
                repository.countByStatus(TaskStatus.DONE));
    }

    private Task getOrThrow(Long id) {
        return repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
    }

    private void apply(Task task, TaskRequest req) {
        task.setTitle(req.title().trim());
        task.setDescription(req.description());
        task.setStatus(req.status());
        task.setDueDate(req.dueDate());
    }
}
