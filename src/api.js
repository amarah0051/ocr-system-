/**
 * API helper for OCR backend
 */

const API_BASE = '/api';

export const api = {
    /**
     * Upload PDF and extract data
     * @param {File} file - PDF file
     * @returns {Promise<Object>} - Extraction result
     */
    async extractPDF(file) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(`${API_BASE}/extract`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Upload failed' }));
            throw new Error(error.error || `HTTP ${response.status}`);
        }

        return response.json();
    },

    /**
     * Download Excel file
     * @param {string} fileId - File ID from extraction response
     * @returns {Promise<Blob>} - Excel file blob
     */
    async downloadExcel(fileId) {
        const response = await fetch(`${API_BASE}/download/${fileId}`);

        if (!response.ok) {
            throw new Error(`Download failed: HTTP ${response.status}`);
        }

        return response.blob();
    },

    /**
     * Trigger download in browser
     * @param {Blob} blob - File blob
     * @param {string} filename - Desired filename
     */
    triggerDownload(blob, filename) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    }
};
