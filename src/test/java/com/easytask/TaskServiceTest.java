package com.easytask;

import com.easytask.dto.StatsResponse;
import com.easytask.dto.TaskRequest;
import com.easytask.dto.TaskResponse;
import com.easytask.entity.Task;
import com.easytask.entity.TaskStatus;
import com.easytask.exception.TaskNotFoundException;
import com.easytask.repository.TaskRepository;
import com.easytask.service.TaskService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository repository;

    @InjectMocks
    private TaskService service;

    @Test
    void create_savesAndReturnsTask() {
        when(repository.save(any(Task.class))).thenAnswer(inv -> {
            Task t = inv.getArgument(0);
            t.setId(1L);
            return t;
        });

        TaskResponse res = service.create(new TaskRequest("  Réviser  ", "desc", TaskStatus.TODO, null));

        assertEquals(1L, res.id());
        assertEquals("Réviser", res.title());
        assertEquals(TaskStatus.TODO, res.status());
        verify(repository).save(any(Task.class));
    }

    @Test
    void findById_unknownId_throwsNotFound() {
        when(repository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(TaskNotFoundException.class, () -> service.findById(99L));
    }

    @Test
    void update_changesFields() {
        Task existing = new Task();
        existing.setId(5L);
        existing.setTitle("Ancien");
        existing.setStatus(TaskStatus.TODO);
        when(repository.findById(5L)).thenReturn(Optional.of(existing));
        when(repository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        TaskResponse res = service.update(5L, new TaskRequest("Nouveau", null, TaskStatus.DONE, null));

        assertEquals("Nouveau", res.title());
        assertEquals(TaskStatus.DONE, res.status());
    }

    @Test
    void delete_existingTask_callsRepository() {
        Task t = new Task();
        t.setId(2L);
        when(repository.findById(2L)).thenReturn(Optional.of(t));

        service.delete(2L);

        verify(repository).delete(t);
    }

    @Test
    void delete_unknownTask_throwsAndNeverDeletes() {
        when(repository.findById(3L)).thenReturn(Optional.empty());
        assertThrows(TaskNotFoundException.class, () -> service.delete(3L));
        verify(repository, never()).delete(any());
    }

    @Test
    void stats_aggregatesCounts() {
        when(repository.count()).thenReturn(10L);
        when(repository.countByStatus(TaskStatus.TODO)).thenReturn(4L);
        when(repository.countByStatus(TaskStatus.IN_PROGRESS)).thenReturn(3L);
        when(repository.countByStatus(TaskStatus.DONE)).thenReturn(3L);

        StatsResponse s = service.stats();

        assertEquals(10, s.total());
        assertEquals(4, s.todo());
        assertEquals(3, s.inProgress());
        assertEquals(3, s.done());
    }
}
