class FormBuilder {
    constructor() {
        this.fields = [];
        this.currentEditIndex = null;
        this.init();
    }

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.loadFromStorage();
        this.applyTheme();
    }

    cacheDOM() {
        this.formFields = document.getElementById('formCanvas');
        this.previewForm = document.getElementById('previewContainer');
        this.editModal = document.getElementById('editModal');
        this.previewModal = document.getElementById('previewModal');
        this.modalBody = document.querySelector('#editModal .modal-body');
        this.fullPreviewForm = document.getElementById('previewFormElement');
    }

    bindEvents() {
        document.querySelectorAll('.field-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.addField(e.currentTarget.dataset.type));
        });

        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
        document.getElementById('saveForm').addEventListener('click', () => this.saveToStorage());
        document.getElementById('loadForm').addEventListener('click', () => this.loadFromStorage());
        document.getElementById('exportJson').addEventListener('click', () => this.exportJSON());
        document.getElementById('exportHtml').addEventListener('click', () => this.exportHTML());
        document.getElementById('clearForm').addEventListener('click', () => this.clearForm());
        document.getElementById('previewForm').addEventListener('click', () => this.showPreviewModal());
        document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelEdit').addEventListener('click', () => this.closeModal());
        document.getElementById('saveEdit').addEventListener('click', () => this.saveFieldEdit());
        document.getElementById('closePreview').addEventListener('click', () => this.closePreviewModal());
        document.getElementById('closePreviewBtn').addEventListener('click', () => this.closePreviewModal());
        document.getElementById('submitPreview').addEventListener('click', (e) => this.handlePreviewSubmit(e));
        document.getElementById('closeJson').addEventListener('click', () => this.closeJsonModal());
        document.getElementById('closeJsonBtn').addEventListener('click', () => this.closeJsonModal());
        document.getElementById('copyJson').addEventListener('click', () => this.copyJson());
        document.getElementById('closeHtml').addEventListener('click', () => this.closeHtmlModal());
        document.getElementById('closeHtmlBtn').addEventListener('click', () => this.closeHtmlModal());
        document.getElementById('copyHtml').addEventListener('click', () => this.copyHtml());

        this.editModal.addEventListener('click', (e) => {
            if (e.target === this.editModal) this.closeModal();
        });
        this.previewModal.addEventListener('click', (e) => {
            if (e.target === this.previewModal) this.closePreviewModal();
        });
    }

    addField(type) {
        const field = {
            id: Date.now(),
            type: type,
            label: this.getDefaultLabel(type),
            placeholder: '',
            required: false,
            options: ['select', 'radio', 'checkbox'].includes(type) ? ['Option 1', 'Option 2'] : []
        };
        this.fields.push(field);
        this.render();
        this.saveToStorage();
    }

    getDefaultLabel(type) {
        const labels = {
            text: 'Text Field',
            email: 'Email Address',
            number: 'Number',
            password: 'Password',
            textarea: 'Text Area',
            select: 'Select Option',
            radio: 'Radio Selection',
            checkbox: 'Checkbox Options',
            date: 'Date',
            time: 'Time',
            'datetime-local': 'Date & Time',
            tel: 'Phone Number',
            url: 'Website URL',
            file: 'File Upload',
            color: 'Color Picker',
            range: 'Range Slider',
            month: 'Month',
            week: 'Week',
            submit: 'Submit'
        };
        return labels[type] || 'Field';
    }

    render() {
        this.renderBuilder();
        this.renderPreview();
    }

    renderBuilder() {
        if (this.fields.length === 0) {
            this.formFields.innerHTML = '<div class="empty-state"><span class="empty-icon">📋</span><p>Click on a field type to add it to your form</p></div>';
            return;
        }

        this.formFields.innerHTML = this.fields.map((field, index) => `
            <div class="form-field-item" draggable="true" data-index="${index}">
                <div class="field-header">
                    <div class="field-label">
                        ${field.label}
                        ${field.required ? '<span class="required-badge">*</span>' : ''}
                    </div>
                    <div class="field-actions">
                        <button class="field-action-btn btn-move">⇅</button>
                        <button class="field-action-btn btn-edit" onclick="formBuilder.editField(${index})">✏️</button>
                        <button class="field-action-btn btn-delete" onclick="formBuilder.deleteField(${index})">🗑️</button>
                    </div>
                </div>
                <div class="field-preview">${this.renderFieldPreview(field)}</div>
            </div>
        `).join('');
        this.attachDragEvents();
    }

    renderFieldPreview(field) {
        const req = field.required ? 'required' : '';
        const ph = field.placeholder ? `placeholder="${field.placeholder}"` : '';
        switch (field.type) {
            case 'textarea': return `<label>${field.label}</label><textarea ${ph} ${req} disabled></textarea>`;
            case 'select': return `<label>${field.label}</label><select ${req} disabled>${field.options.map(opt => `<option>${opt}</option>`).join('')}</select>`;
            case 'radio':
            case 'checkbox': return `<label>${field.label}</label>${field.options.map(opt => `<div><input type="${field.type}" disabled> ${opt}</div>`).join('')}`;
            case 'submit': return `<button type="submit" class="btn-primary" disabled>${field.label}</button>`;
            default: return `<label>${field.label}</label><input type="${field.type}" ${ph} ${req} disabled>`;
        }
    }

    renderPreview() {
        if (this.fields.length === 0) {
            this.previewForm.innerHTML = '<div class="empty-state"><span class="empty-icon">👁️</span><p>Your form preview will appear here</p></div>';
            return;
        }
        this.previewForm.innerHTML = this.fields.map(field => `<div class="preview-form-field"><label>${field.label}${field.required ? ' *' : ''}</label>${this.renderPreviewInput(field)}</div>`).join('');
    }

    renderPreviewInput(field) {
        const req = field.required ? 'required' : '';
        const ph = field.placeholder ? `placeholder="${field.placeholder}"` : '';
        switch (field.type) {
            case 'textarea': return `<textarea ${ph} ${req}></textarea>`;
            case 'select': return `<select ${req}><option value="">Select an option</option>${field.options.map(opt => `<option value="${opt}">${opt}</option>`).join('')}</select>`;
            case 'radio': return `<div class="radio-group">${field.options.map((opt, i) => `<div class="radio-option"><input type="radio" id="${field.id}_${i}" name="${field.id}" value="${opt}" ${req}><label for="${field.id}_${i}">${opt}</label></div>`).join('')}</div>`;
            case 'checkbox': return `<div class="checkbox-group">${field.options.map((opt, i) => `<div class="checkbox-option"><input type="checkbox" id="${field.id}_${i}" value="${opt}"><label for="${field.id}_${i}">${opt}</label></div>`).join('')}</div>`;
            case 'submit': return `<button type="submit" class="btn-primary" style="margin-top: 10px;">${field.label}</button>`;
            default: return `<input type="${field.type}" ${ph} ${req}>`;
        }
    }

    editField(index) {
        this.currentEditIndex = index;
        const field = this.fields[index];
        let optionsHTML = '';
        if (field.options && field.options.length > 0) {
            optionsHTML = `<div class="form-group"><label>Options</label><div class="options-list" id="optionsList">${field.options.map((opt, i) => `<div class="option-item"><input type="text" value="${opt}" data-option-index="${i}"><button onclick="formBuilder.removeOption(${i})">Remove</button></div>`).join('')}</div><button class="btn-add-option" onclick="formBuilder.addOption()">+ Add Option</button></div>`;
        }
        this.modalBody.innerHTML = `<div class="form-group"><label>Field Label</label><input type="text" id="editLabel" value="${field.label}"></div><div class="form-group"><label>Placeholder Text</label><input type="text" id="editPlaceholder" value="${field.placeholder || ''}"></div><div class="form-group"><div class="checkbox-wrapper"><input type="checkbox" id="editRequired" ${field.required ? 'checked' : ''}><label for="editRequired">Required Field</label></div></div>${optionsHTML}`;
        this.editModal.classList.add('active');
    }

    saveFieldEdit() {
        const field = this.fields[this.currentEditIndex];
        field.label = document.getElementById('editLabel').value;
        field.placeholder = document.getElementById('editPlaceholder').value;
        field.required = document.getElementById('editRequired').checked;
        if (field.options && field.options.length > 0) {
            field.options = Array.from(document.querySelectorAll('#optionsList input')).map(input => input.value);
        }
        this.render();
        this.saveToStorage();
        this.closeModal();
    }

    addOption() {
        const field = this.fields[this.currentEditIndex];
        field.options.push(`Option ${field.options.length + 1}`);
        this.editField(this.currentEditIndex);
    }

    removeOption(index) {
        const field = this.fields[this.currentEditIndex];
        field.options.splice(index, 1);
        this.editField(this.currentEditIndex);
    }

    deleteField(index) {
        if (confirm('Delete this field?')) {
            this.fields.splice(index, 1);
            this.render();
            this.saveToStorage();
        }
    }

    clearForm() {
        if (confirm('Clear all fields?')) {
            this.fields = [];
            this.render();
            this.saveToStorage();
        }
    }

    attachDragEvents() {
        document.querySelectorAll('.form-field-item').forEach(item => {
            item.addEventListener('dragstart', () => item.classList.add('dragging'));
            item.addEventListener('dragend', () => item.classList.remove('dragging'));
            item.addEventListener('dragover', (e) => {
                e.preventDefault();
                const afterElement = this.getDragAfterElement(e.clientY);
                const dragging = document.querySelector('.dragging');
                if (afterElement == null) {
                    this.formFields.appendChild(dragging);
                } else {
                    this.formFields.insertBefore(dragging, afterElement);
                }
            });
            item.addEventListener('drop', () => this.reorderFields());
        });
    }

    getDragAfterElement(y) {
        const draggableElements = [...document.querySelectorAll('.form-field-item:not(.dragging)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    reorderFields() {
        const newOrder = [];
        document.querySelectorAll('.form-field-item').forEach(item => {
            newOrder.push(this.fields[parseInt(item.dataset.index)]);
        });
        this.fields = newOrder;
        this.render();
        this.saveToStorage();
    }

    showPreviewModal() {
        if (this.fields.length === 0) {
            alert('Add fields first');
            return;
        }
        this.fullPreviewForm.innerHTML = this.fields.map(field => `<div class="preview-form-field"><label>${field.label}${field.required ? ' *' : ''}</label>${this.renderPreviewInput(field)}</div>`).join('');
        this.previewModal.classList.add('active');
    }

    handlePreviewSubmit(e) {
        e.preventDefault();
        const data = {};
        for (let [key, value] of new FormData(this.fullPreviewForm).entries()) {
            data[key] = value;
        }
        alert('Form submitted!\n\n' + JSON.stringify(data, null, 2));
    }

    closeModal() {
        this.editModal.classList.remove('active');
    }

    closePreviewModal() {
        this.previewModal.classList.remove('active');
    }

    closeJsonModal() {
        document.getElementById('jsonModal').classList.remove('active');
    }

    closeHtmlModal() {
        document.getElementById('htmlModal').classList.remove('active');
    }

    copyJson() {
        const jsonOutput = document.getElementById('jsonOutput');
        jsonOutput.select();
        document.execCommand('copy');
        this.showNotification('Copied to clipboard!');
    }

    copyHtml() {
        const htmlOutput = document.getElementById('htmlOutput');
        htmlOutput.select();
        document.execCommand('copy');
        this.showNotification('Copied to clipboard!');
    }

    saveToStorage() {
        localStorage.setItem('formBuilderData', JSON.stringify(this.fields));
        this.showNotification('Saved!');
    }

    loadFromStorage() {
        const saved = localStorage.getItem('formBuilderData');
        if (saved) {
            this.fields = JSON.parse(saved);
            this.render();
            this.showNotification('Loaded!');
        } else {
            alert('No saved form');
        }
    }

    exportJSON() {
        if (this.fields.length === 0) {
            alert('Add fields first');
            return;
        }
        const jsonModal = document.getElementById('jsonModal');
        const jsonOutput = document.getElementById('jsonOutput');
        jsonOutput.value = JSON.stringify(this.fields, null, 2);
        jsonModal.classList.add('active');
    }

    exportHTML() {
        if (this.fields.length === 0) {
            alert('Add fields first');
            return;
        }
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generated Form</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 40px; background: #f5f5f5; }
        .form-container { max-width: 600px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { margin-bottom: 30px; }
        .form-field { margin-bottom: 20px; }
        label { display: block; margin-bottom: 8px; font-weight: 600; }
        input, textarea, select { width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 6px; font-size: 14px; }
        input:focus, textarea:focus, select:focus { outline: none; border-color: #6366f1; }
        .radio-group, .checkbox-group { display: flex; flex-direction: column; gap: 10px; }
        button { background: #6366f1; color: white; padding: 12px 24px; border: none; border-radius: 6px; cursor: pointer; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="form-container">
        <h1>Generated Form</h1>
        <form id="generatedForm">
            ${this.fields.map(field => `<div class="form-field"><label>${field.label}${field.required ? ' *' : ''}</label>${this.renderPreviewInput(field)}</div>`).join('')}
            <button type="submit">Submit</button>
        </form>
    </div>
    <script>
        document.getElementById('generatedForm').addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Form submitted!');
        });
    </script>
</body>
</html>`;
        const htmlModal = document.getElementById('htmlModal');
        const htmlOutput = document.getElementById('htmlOutput');
        htmlOutput.value = html;
        htmlModal.classList.add('active');
    }

    toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const newTheme = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    }

    applyTheme() {
        const saved = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', saved);
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #10b981; color: white; padding: 16px 24px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 10000;';
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 2000);
    }
}

const formBuilder = new FormBuilder();
