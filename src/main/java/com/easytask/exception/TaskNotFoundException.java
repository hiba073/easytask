package com.easytask.exception;

public class TaskNotFoundException extends RuntimeException {
    public TaskNotFoundException(Long id) {
        super("Tâche introuvable : " + id);
    }
}
