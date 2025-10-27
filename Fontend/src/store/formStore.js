// src/store/formStore.js
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const useFormStore = create(
  immer((set, get) => ({
    // State
    forms: new Map(),
    
    // Actions
    initializeForm: (formId, initialData = {}, config = {}) => {
      set((state) => {
        state.forms.set(formId, {
          data: initialData,
          errors: {},
          touched: {},
          isSubmitting: false,
          isValid: true,
          isDirty: false,
          config: {
            validateOnChange: true,
            validateOnBlur: true,
            resetOnSubmit: false,
            ...config
          },
          initialData: { ...initialData },
          submitCount: 0,
          lastSubmit: null,
        });
      });
    },

    updateField: (formId, fieldName, value) => {
      set((state) => {
        const form = state.forms.get(formId);
        if (!form) return;

        // Update field value
        form.data[fieldName] = value;
        form.touched[fieldName] = true;
        form.isDirty = JSON.stringify(form.data) !== JSON.stringify(form.initialData);

        // Validate if configured to do so
        if (form.config.validateOnChange) {
          get().validateField(formId, fieldName);
        }
      });
    },

    updateFields: (formId, fields) => {
      set((state) => {
        const form = state.forms.get(formId);
        if (!form) return;

        // Update multiple fields
        Object.entries(fields).forEach(([fieldName, value]) => {
          form.data[fieldName] = value;
          form.touched[fieldName] = true;
        });

        form.isDirty = JSON.stringify(form.data) !== JSON.stringify(form.initialData);

        // Validate if configured to do so
        if (form.config.validateOnChange) {
          get().validateForm(formId);
        }
      });
    },

    setFieldError: (formId, fieldName, error) => {
      set((state) => {
        const form = state.forms.get(formId);
        if (!form) return;

        if (error) {
          form.errors[fieldName] = error;
        } else {
          delete form.errors[fieldName];
        }

        form.isValid = Object.keys(form.errors).length === 0;
      });
    },

    setFieldTouched: (formId, fieldName, touched = true) => {
      set((state) => {
        const form = state.forms.get(formId);
        if (!form) return;

        form.touched[fieldName] = touched;

        // Validate if configured to do so
        if (touched && form.config.validateOnBlur) {
          get().validateField(formId, fieldName);
        }
      });
    },

    validateField: (formId, fieldName, validator = null) => {
      const form = get().forms.get(formId);
      if (!form) return;

      const value = form.data[fieldName];
      let error = null;

      // Use provided validator or form's validator
      if (validator) {
        error = validator(value, form.data);
      } else if (form.config.validators && form.config.validators[fieldName]) {
        error = form.config.validators[fieldName](value, form.data);
      }

      get().setFieldError(formId, fieldName, error);
      return !error;
    },

    validateForm: (formId) => {
      const form = get().forms.get(formId);
      if (!form || !form.config.validators) return true;

      let isValid = true;

      // Validate all fields
      Object.keys(form.config.validators).forEach(fieldName => {
        const fieldValid = get().validateField(formId, fieldName);
        if (!fieldValid) isValid = false;
      });

      // Run form-level validation if provided
      if (form.config.formValidator) {
        const formError = form.config.formValidator(form.data);
        if (formError) {
          get().setFormError(formId, formError);
          isValid = false;
        }
      }

      return isValid;
    },

    setFormError: (formId, error) => {
      set((state) => {
        const form = state.forms.get(formId);
        if (!form) return;

        form.errors._form = error;
        form.isValid = false;
      });
    },

    clearFormError: (formId) => {
      set((state) => {
        const form = state.forms.get(formId);
        if (!form) return;

        delete form.errors._form;
        form.isValid = Object.keys(form.errors).length === 0;
      });
    },

    setSubmitting: (formId, isSubmitting) => {
      set((state) => {
        const form = state.forms.get(formId);
        if (!form) return;

        form.isSubmitting = isSubmitting;
        
        if (isSubmitting) {
          form.submitCount++;
          form.lastSubmit = Date.now();
        }
      });
    },

    resetForm: (formId, newInitialData = null) => {
      set((state) => {
        const form = state.forms.get(formId);
        if (!form) return;

        const initialData = newInitialData || form.initialData;
        
        form.data = { ...initialData };
        form.errors = {};
        form.touched = {};
        form.isSubmitting = false;
        form.isValid = true;
        form.isDirty = false;
        form.initialData = { ...initialData };
      });
    },

    resetField: (formId, fieldName) => {
      set((state) => {
        const form = state.forms.get(formId);
        if (!form) return;

        form.data[fieldName] = form.initialData[fieldName];
        delete form.errors[fieldName];
        form.touched[fieldName] = false;
        form.isDirty = JSON.stringify(form.data) !== JSON.stringify(form.initialData);
        form.isValid = Object.keys(form.errors).length === 0;
      });
    },

    destroyForm: (formId) => {
      set((state) => {
        state.forms.delete(formId);
      });
    },

    // Getters
    getForm: (formId) => {
      return get().forms.get(formId);
    },

    getFieldValue: (formId, fieldName) => {
      const form = get().forms.get(formId);
      return form ? form.data[fieldName] : undefined;
    },

    getFieldError: (formId, fieldName) => {
      const form = get().forms.get(formId);
      return form ? form.errors[fieldName] : undefined;
    },

    isFieldTouched: (formId, fieldName) => {
      const form = get().forms.get(formId);
      return form ? !!form.touched[fieldName] : false;
    },

    isFormValid: (formId) => {
      const form = get().forms.get(formId);
      return form ? form.isValid : false;
    },

    isFormDirty: (formId) => {
      const form = get().forms.get(formId);
      return form ? form.isDirty : false;
    },

    isFormSubmitting: (formId) => {
      const form = get().forms.get(formId);
      return form ? form.isSubmitting : false;
    },

    // Auto-save functionality
    enableAutoSave: (formId, saveFunction, interval = 30000) => {
      const form = get().forms.get(formId);
      if (!form) return;

      // Clear existing auto-save
      if (form.autoSaveInterval) {
        clearInterval(form.autoSaveInterval);
      }

      const autoSaveInterval = setInterval(() => {
        const currentForm = get().forms.get(formId);
        if (currentForm && currentForm.isDirty && !currentForm.isSubmitting) {
          saveFunction(currentForm.data);
        }
      }, interval);

      set((state) => {
        const form = state.forms.get(formId);
        if (form) {
          form.autoSaveInterval = autoSaveInterval;
        }
      });
    },

    disableAutoSave: (formId) => {
      set((state) => {
        const form = state.forms.get(formId);
        if (form && form.autoSaveInterval) {
          clearInterval(form.autoSaveInterval);
          delete form.autoSaveInterval;
        }
      });
    },

    // Bulk operations
    initializeForms: (forms) => {
      set((state) => {
        forms.forEach(({ formId, initialData, config }) => {
          state.forms.set(formId, {
            data: initialData || {},
            errors: {},
            touched: {},
            isSubmitting: false,
            isValid: true,
            isDirty: false,
            config: {
              validateOnChange: true,
              validateOnBlur: true,
              resetOnSubmit: false,
              ...config
            },
            initialData: { ...(initialData || {}) },
            submitCount: 0,
            lastSubmit: null,
          });
        });
      });
    },

    clearAllForms: () => {
      set((state) => {
        // Clear auto-save intervals
        for (const form of state.forms.values()) {
          if (form.autoSaveInterval) {
            clearInterval(form.autoSaveInterval);
          }
        }
        
        state.forms.clear();
      });
    }
  }))
);

export { useFormStore };