import { describe, it, expect } from 'vitest';
import { validateTaskForm, validateProjectForm, getFieldError } from '@/utils/validation';

describe('Form Validation', () => {
  describe('validateTaskForm', () => {
    it('should validate valid task form', () => {
      const result = validateTaskForm({
        title: 'Valid Task Title',
        description: 'Valid description',
        estimatedHours: 2.5,
      });
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject empty title', () => {
      const result = validateTaskForm({
        title: '',
        description: 'Some description',
      });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'title',
        message: 'Task title is required',
      });
    });

    it('should reject title shorter than 3 characters', () => {
      const result = validateTaskForm({ title: 'ab' });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'title',
        message: 'Task title must be at least 3 characters',
      });
    });

    it('should reject title longer than 255 characters', () => {
      const result = validateTaskForm({
        title: 'a'.repeat(256),
      });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'title',
        message: 'Task title must not exceed 255 characters',
      });
    });

    it('should reject negative estimated hours', () => {
      const result = validateTaskForm({
        title: 'Valid Title',
        estimatedHours: -1,
      });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'estimatedHours',
        message: 'Estimated hours must be positive',
      });
    });

    it('should reject estimated hours > 1000', () => {
      const result = validateTaskForm({
        title: 'Valid Title',
        estimatedHours: 1001,
      });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'estimatedHours',
        message: 'Estimated hours must be less than 1000',
      });
    });

    it('should reject description longer than 2000 characters', () => {
      const result = validateTaskForm({
        title: 'Valid Title',
        description: 'a'.repeat(2001),
      });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'description',
        message: 'Description must not exceed 2000 characters',
      });
    });
  });

  describe('validateProjectForm', () => {
    it('should validate valid project form', () => {
      const result = validateProjectForm({
        name: 'Valid Project',
        description: 'Valid description',
      });
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject empty name', () => {
      const result = validateProjectForm({
        name: '',
      });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'name',
        message: 'Project name is required',
      });
    });

    it('should reject name shorter than 3 characters', () => {
      const result = validateProjectForm({
        name: 'ab',
      });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'name',
        message: 'Project name must be at least 3 characters',
      });
    });
  });

  describe('getFieldError', () => {
    it('should return error message for field', () => {
      const errors = [
        { field: 'title', message: 'Title is required' },
        { field: 'description', message: 'Description is invalid' },
      ];
      expect(getFieldError(errors, 'title')).toBe('Title is required');
      expect(getFieldError(errors, 'description')).toBe('Description is invalid');
    });

    it('should return undefined for missing field', () => {
      const errors = [{ field: 'title', message: 'Title is required' }];
      expect(getFieldError(errors, 'description')).toBeUndefined();
    });

    it('should return undefined for empty errors', () => {
      expect(getFieldError([], 'title')).toBeUndefined();
    });
  });
});
