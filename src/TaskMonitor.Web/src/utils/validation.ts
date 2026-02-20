export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export const validateTaskForm = (data: {
  title?: string;
  description?: string;
  estimatedHours?: number;
}): ValidationResult => {
  const errors: ValidationError[] = [];

  if (!data.title || data.title.trim().length === 0) {
    errors.push({ field: 'title', message: 'Task title is required' });
  } else if (data.title.trim().length < 3) {
    errors.push({ field: 'title', message: 'Task title must be at least 3 characters' });
  } else if (data.title.trim().length > 255) {
    errors.push({ field: 'title', message: 'Task title must not exceed 255 characters' });
  }

  if (data.description && data.description.length > 2000) {
    errors.push({ field: 'description', message: 'Description must not exceed 2000 characters' });
  }

  if (data.estimatedHours !== undefined) {
    if (data.estimatedHours < 0) {
      errors.push({ field: 'estimatedHours', message: 'Estimated hours must be positive' });
    } else if (data.estimatedHours > 1000) {
      errors.push({ field: 'estimatedHours', message: 'Estimated hours must be less than 1000' });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateProjectForm = (data: {
  name?: string;
  description?: string;
}): ValidationResult => {
  const errors: ValidationError[] = [];

  if (!data.name || data.name.trim().length === 0) {
    errors.push({ field: 'name', message: 'Project name is required' });
  } else if (data.name.trim().length < 3) {
    errors.push({ field: 'name', message: 'Project name must be at least 3 characters' });
  } else if (data.name.trim().length > 255) {
    errors.push({ field: 'name', message: 'Project name must not exceed 255 characters' });
  }

  if (data.description && data.description.length > 2000) {
    errors.push({ field: 'description', message: 'Description must not exceed 2000 characters' });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const getFieldError = (errors: ValidationError[], field: string): string | undefined => {
  return errors.find((e) => e.field === field)?.message;
};
