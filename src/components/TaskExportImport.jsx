import React, { useState } from 'react';
import { Button, Modal, Form } from 'react-bootstrap';
import { Download, Upload } from 'react-bootstrap-icons';

const TaskExportImport = ({ tasks, onImport }) => {
  const [showModal, setShowModal] = useState(false);
  const [importError, setImportError] = useState('');

  const handleExport = () => {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `tasks-export-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedTasks = JSON.parse(e.target.result);
        
        // Validate the imported data structure
        if (!importedTasks.todo || !importedTasks.inProgress || !importedTasks.done) {
          throw new Error('Invalid task data structure');
        }

        // Validate each task has required fields
        const allTasks = [...importedTasks.todo, ...importedTasks.inProgress, ...importedTasks.done];
        const requiredFields = ['id', 'title', 'description', 'priority', 'dueDate'];
        
        for (const task of allTasks) {
          for (const field of requiredFields) {
            if (!(field in task)) {
              throw new Error(`Missing required field: ${field}`);
            }
          }
        }

        onImport(importedTasks);
        setShowModal(false);
        setImportError('');
      } catch (error) {
        setImportError(error.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <>
      <div className="d-flex gap-2">
        <Button variant="outline-primary" onClick={handleExport}>
          <Download className="me-2" />
          Export Tasks
        </Button>
        <Button variant="outline-primary" onClick={() => setShowModal(true)}>
          <Upload className="me-2" />
          Import Tasks
        </Button>
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Import Tasks</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Select JSON file to import</Form.Label>
              <Form.Control
                type="file"
                accept=".json"
                onChange={handleImport}
              />
              {importError && (
                <Form.Text className="text-danger">
                  {importError}
                </Form.Text>
              )}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default TaskExportImport; 