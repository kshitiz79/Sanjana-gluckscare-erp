// src/hooks/useForm.js
import { useEffect, useCallback } from 'react';
import { useFormStore } from '../store/formStore';

export const useForm = (formId, initialData = {}, config = {}) => {
  const {
    initializeForm,
    updateField,
    updateFields,
    setFieldError,
    setFieldTouched,
    validateField,
    validateForm,
    setSubmitting,
    resetForm,
    resetField,
    destroyForm,
    getForm,
    getFieldValue,
    getFieldError,
    isFieldTouched,
    isFormValid,
    isFormDirty,
    isFormSubmitting,
    enableAutoSave,
    disableAutoSave,
  } = useFormStore();

  // Initialize form on mount
  useEffect(() => {
    initializeForm(formId, initialData, config);
    
    return () => {
      // Cleanup on unmount
      disableAutoSave(formId);
      if (config.destroyOnUnmount !== false) {
        destroyForm(formId);
      }
    };
  }, [formId]);

  const form = getForm(formId);

  const handleFieldChange = useCallback((fieldName, value) => {
    updateField(formId, fieldName, value);
  }, [formId, updateField]);

  const handleFieldBlur = useCallback((fieldName) => {
    setFieldTouched(formId, fieldName, true);
  }, [formId, setFieldTouched]);

  const handleSubmit = useCallback(async (onSubmit) => {
    if (!onSubmit) return;

    // Validate form
    const isValid = validateForm(formId);
    if (!isValid) return;

    setSubmitting(formId, true);

    try {
      const formData = form?.data || {};
      await onSubmit(formData);
      
      if (config.resetOnSubmit) {
        resetForm(formId);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      throw error;
    } finally {
      setSubmitting(formId, false);
    }
  }, [formId, form?.data, config.resetOnSubmit, validateForm, setSubmitting, resetForm]);

  const setFieldValue = useCallback((fieldName, value) => {
    updateField(formId, fieldName, value);
  }, [formId, updateField]);

  const setFieldsValue = useCallback((fields) => {
    updateFields(formId, fields);
  }, [formId, updateFields]);

  const setError = useCallback((fieldName, error) => {
    setFieldError(formId, fieldName, error);
  }, [formId, setFieldError]);

  const setTouched = useCallback((fieldName, touched = true) => {
    setFieldTouched(formId, fieldName, touched);
  }, [formId, setFieldTouched]);

  const validate = useCallback((fieldName) => {
    return validateField(formId, fieldName);
  }, [formId, validateField]);

  const reset = useCallback((newInitialData) => {
    resetForm(formId, newInitialData);
  }, [formId, resetForm]);

  const resetSingleField = useCallback((fieldName) => {
    resetField(formId, fieldName);
  }, [formId, resetField]);

  // Auto-save functionality
  const enableAutoSaveFeature = useCallback((saveFunction, interval) => {
    enableAutoSave(formId, saveFunction, interval);
  }, [formId, enableAutoSave]);

  const disableAutoSaveFeature = useCallback(() => {
    disableAutoSave(formId);
  }, [formId, disableAutoSave]);

  return {
    // Form state
    values: form?.data || {},
    errors: form?.errors || {},
    touched: form?.touched || {},
    isSubmitting: isFormSubmitting(formId),
    isValid: isFormValid(formId),
    isDirty: isFormDirty(formId),
    
    // Field helpers
    getFieldProps: (fieldName) => ({
      value: getFieldValue(formId, fieldName) || '',
      onChange: (e) => {
        const value = e.target ? e.target.value : e;
        handleFieldChange(fieldName, value);
      },
      onBlur: () => handleFieldBlur(fieldName),
      error: getFieldError(formId, fieldName),
      touched: isFieldTouched(formId, fieldName),
    }),
    
    // Actions
    setFieldValue,
    setFieldsValue,
    setError,
    setTouched,
    validate,
    handleSubmit,
    reset,
    resetField: resetSingleField,
    
    // Auto-save
    enableAutoSave: enableAutoSaveFeature,
    disableAutoSave: disableAutoSaveFeature,
  };
};

// Hook for array fields (dynamic forms)
export const useFieldArray = (formId, fieldName) => {
  const { getFieldValue, setFieldValue } = useFormStore();
  
  const fields = getFieldValue(formId, fieldName) || [];

  const append = useCallback((value) => {
    const newFields = [...fields, value];
    setFieldValue(formId, fieldName, newFields);
  }, [formId, fieldName, fields, setFieldValue]);

  const prepend = useCallback((value) => {
    const newFields = [value, ...fields];
    setFieldValue(formId, fieldName, newFields);
  }, [formId, fieldName, fields, setFieldValue]);

  const remove = useCallback((index) => {
    const newFields = fields.filter((_, i) => i !== index);
    setFieldValue(formId, fieldName, newFields);
  }, [formId, fieldName, fields, setFieldValue]);

  const insert = useCallback((index, value) => {
    const newFields = [...fields];
    newFields.splice(index, 0, value);
    setFieldValue(formId, fieldName, newFields);
  }, [formId, fieldName, fields, setFieldValue]);

  const move = useCallback((from, to) => {
    const newFields = [...fields];
    const item = newFields.splice(from, 1)[0];
    newFields.splice(to, 0, item);
    setFieldValue(formId, fieldName, newFields);
  }, [formId, fieldName, fields, setFieldValue]);

  const swap = useCallback((indexA, indexB) => {
    const newFields = [...fields];
    [newFields[indexA], newFields[indexB]] = [newFields[indexB], newFields[indexA]];
    setFieldValue(formId, fieldName, newFields);
  }, [formId, fieldName, fields, setFieldValue]);

  return {
    fields,
    append,
    prepend,
    remove,
    insert,
    move,
    swap,
  };
};