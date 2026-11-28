package com.easytask.repository;

import com.easytask.entity.Task;
import com.easytask.entity.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    long countByStatus(TaskStatus status);
    List<Task> findAllByOrderByCreatedAtDesc();
}
