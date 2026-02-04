import React, { useState } from 'react';
import { api } from './api';
import './App.css';

function App() {
    // State
    const [file, setFile] = useState(null);
    const [margin, setMargin] = useState(0);
    const [conversion, setConversion] = useState('none');
    const [rateBase, setRateBase] = useState(1);
    const [rateTarget, setRateTarget] = useState(0.92);
    const [applyMargin, setApplyMargin] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [result, setResult] = useState(null);
    const [processedRows, setProcessedRows] = useState([]);

    // File upload handler
    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && selectedFile.type === 'application/pdf') {
            setFile(selectedFile);
            setError(null);
        } else {
            setError('Please select a valid PDF file');
            setFile(null);
        }
    };

    // Validation
    const validate = () => {
        if (!file) {
            setError('Please upload a PDF file');
            return false;
        }
        if (margin < 0) {
            setError('Margin must be >= 0');
            return false;
        }
        if (conversion !== 'none') {
            if (rateBase <= 0 || rateTarget <= 0) {
                setError('Exchange rate values must be > 0');
                return false;
            }
        }
        return true;
    };

    // Process rows with margin and conversion
    const processRows = (rows) => {
        return rows.map(row => {
            let salesprice = parseFloat(row.Salesprice) || 0;
            let currency = row.Currency || 'USD';
            let salesExchangeRate = 1;

            // Apply margin
            const marginAmount = salesprice * (margin / 100);
            const salespriceWithMargin = salesprice + marginAmount;

            // Apply conversion
            if (conversion !== 'none') {
                const exchangeRate = rateTarget / rateBase;
                salesprice = salesprice * exchangeRate;
                const salespriceWithMarginConverted = salespriceWithMargin * exchangeRate;
                currency = conversion === 'usd-eur' ? 'EUR' : 'USD';

                return {
                    ...row,
                    Currency: currency,
                    SalesCurrency: currency,
                    SalesExchangeRate: exchangeRate,
                    OriginalSalesprice: parseFloat(row.Salesprice),
                    MarginAmount: marginAmount * exchangeRate,
                    SalespriceWithMargin: salespriceWithMarginConverted,
                    Salesprice: applyMargin ? salespriceWithMarginConverted : salesprice,
                    DisplaySalesprice: applyMargin ? salespriceWithMarginConverted : salesprice
                };
            } else {
                return {
                    ...row,
                    Currency: currency,
                    SalesCurrency: currency,
                    SalesExchangeRate: salesExchangeRate,
                    OriginalSalesprice: parseFloat(row.Salesprice),
                    MarginAmount: marginAmount,
                    SalespriceWithMargin: salespriceWithMargin,
                    Salesprice: applyMargin ? salespriceWithMargin : salesprice,
                    DisplaySalesprice: applyMargin ? salespriceWithMargin : salesprice
                };
            }
        });
    };

    // Extract handler
    const handleExtract = async () => {
        if (!validate()) return;

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const data = await api.extractPDF(file);
            setResult(data);
            const processed = processRows(data.rows || []);
            setProcessedRows(processed);
        } catch (err) {
            setError(err.message || 'Extraction failed');
        } finally {
            setLoading(false);
        }
    };

    // Download handler
    const handleDownload = async () => {
        if (!result?.download_url) return;

        try {
            const fileId = result.download_url.split('/').pop();
            const blob = await api.downloadExcel(fileId);
            const filename = `quote_${result.quote_meta?.quote_no || 'export'}_${new Date().toISOString().split('T')[0]}.xlsx`;
            api.triggerDownload(blob, filename);
        } catch (err) {
            setError(`Download failed: ${err.message}`);
        }
    };

    // Re-process when settings change
    React.useEffect(() => {
        if (result?.rows) {
            const processed = processRows(result.rows);
            setProcessedRows(processed);
        }
    }, [margin, conversion, rateBase, rateTarget, applyMargin, result]);

    return (
        <div className="app">
            {/* Header */}
            <header className="header">
                <div className="container">
                    <h1 className="title gradient-text">OCR to Excel Converter</h1>
                    <p className="subtitle">Extract quote data from PDFs with margin and currency conversion</p>
                </div>
            </header>

            {/* Main Content */}
            <main className="main">
                <div className="container">
                    {/* Upload Section */}
                    <section className="card animate-fade-in">
                        <h2 className="card-title">
                            <span className="icon">📄</span>
                            Upload PDF
                        </h2>
                        <div className="upload-area">
                            <input
                                type="file"
                                id="file-upload"
                                accept=".pdf"
                                onChange={handleFileChange}
                                className="file-input"
                            />
                            <label htmlFor="file-upload" className="file-label">
                                <span className="upload-icon">⬆️</span>
                                <span className="upload-text">
                                    {file ? file.name : 'Choose PDF file or drag here'}
                                </span>
                                <span className="upload-hint">PDF files only</span>
                            </label>
                        </div>
                    </section>

                    {/* Settings Section */}
                    <section className="card animate-fade-in" style={{ animationDelay: '0.1s' }}>
                        <h2 className="card-title">
                            <span className="icon">⚙️</span>
                            Settings
                        </h2>
                        <div className="settings-grid">
                            {/* Margin */}
                            <div className="form-group">
                                <label htmlFor="margin" className="label">
                                    Margin %
                                </label>
                                <input
                                    type="number"
                                    id="margin"
                                    min="0"
                                    step="0.1"
                                    value={margin}
                                    onChange={(e) => setMargin(parseFloat(e.target.value) || 0)}
                                    className="input"
                                    placeholder="0"
                                />
                            </div>

                            {/* Currency Conversion */}
                            <div className="form-group">
                                <label htmlFor="conversion" className="label">
                                    Currency Conversion
                                </label>
                                <select
                                    id="conversion"
                                    value={conversion}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setConversion(val);
                                        if (val === 'usd-eur') {
                                            setRateBase(1);
                                            setRateTarget(0.92);
                                        } else if (val === 'eur-usd') {
                                            setRateBase(1);
                                            setRateTarget(1.08);
                                        }
                                    }}
                                    className="select"
                                >
                                    <option value="none">None</option>
                                    <option value="usd-eur">USD → EUR</option>
                                    <option value="eur-usd">EUR → USD</option>
                                </select>
                            </div>

                            {/* Manual Rate Entry Boxes */}
                            {conversion !== 'none' && (
                                <>
                                    <div className="form-group">
                                        <label className="label">
                                            {conversion === 'usd-eur' ? 'Amount (USD)' : 'Amount (EUR)'}
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={rateBase}
                                            onChange={(e) => setRateBase(parseFloat(e.target.value) || 0)}
                                            className="input"
                                            placeholder="1.00"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="label">
                                            {conversion === 'usd-eur' ? 'Equals (EUR)' : 'Equals (USD)'}
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={rateTarget}
                                            onChange={(e) => setRateTarget(parseFloat(e.target.value) || 0)}
                                            className="input"
                                            placeholder="1.00"
                                        />
                                    </div>
                                    {/* Calculated Rate Preview */}
                                    {rateBase > 0 && (
                                        <div className="form-group">
                                            <label className="label">Effective Rate</label>
                                            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--primary-light)' }}>
                                                1 {conversion === 'usd-eur' ? 'USD' : 'EUR'} = {(rateTarget / rateBase).toFixed(4)} {conversion === 'usd-eur' ? 'EUR' : 'USD'}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            {/* Apply Margin Toggle */}
                            <div className="form-group toggle-group">
                                <label className="toggle-label">
                                    <input
                                        type="checkbox"
                                        checked={applyMargin}
                                        onChange={(e) => setApplyMargin(e.target.checked)}
                                        className="toggle-input"
                                    />
                                    <span className="toggle-slider"></span>
                                    <span className="toggle-text">Apply margin to export</span>
                                </label>
                            </div>
                        </div>
                    </section>

                    {/* Extract Button */}
                    <div className="action-section animate-fade-in" style={{ animationDelay: '0.2s' }}>
                        <button
                            onClick={handleExtract}
                            disabled={loading || !file}
                            className="btn btn-primary btn-large"
                        >
                            {loading ? (
                                <>
                                    <span className="spinner"></span>
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <span className="icon">🚀</span>
                                    Extract Data
                                </>
                            )}
                        </button>
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="alert alert-error animate-slide-in">
                            <span className="alert-icon">⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Results Section */}
                    {result && processedRows.length > 0 && (
                        <section className="card animate-fade-in">
                            <div className="results-header">
                                <h2 className="card-title">
                                    <span className="icon">✅</span>
                                    Extraction Results
                                </h2>
                                <button onClick={handleDownload} className="btn btn-success">
                                    <span className="icon">⬇️</span>
                                    Download Excel
                                </button>
                            </div>

                            {/* Quote Meta */}
                            {result.quote_meta && (
                                <div className="meta-info">
                                    <div className="meta-item">
                                        <span className="meta-label">Quote #:</span>
                                        <span className="meta-value">{result.quote_meta.quote_no || 'N/A'}</span>
                                    </div>
                                    <div className="meta-item">
                                        <span className="meta-label">Items:</span>
                                        <span className="meta-value">{processedRows.length}</span>
                                    </div>
                                    <div className="meta-item">
                                        <span className="meta-label">Currency:</span>
                                        <span className="meta-value">{processedRows[0]?.Currency || 'USD'}</span>
                                    </div>
                                </div>
                            )}

                            {/* Preview Table */}
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Item</th>
                                            <th>Quantity</th>
                                            <th>Original Price</th>
                                            <th>Margin Amount</th>
                                            <th>Price + Margin</th>
                                            <th>Export Price</th>
                                            <th>Discount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {processedRows.map((row, idx) => (
                                            <tr key={idx}>
                                                <td className="item-cell">
                                                    <div className="item-name">{row.Item || 'N/A'}</div>
                                                    <div className="item-memo">{row['Memo (Line)']}</div>
                                                </td>
                                                <td>{row.Quantity || 1}</td>
                                                <td className="price-cell">
                                                    {conversion === 'usd-eur' ? '€' : conversion === 'eur-usd' ? '$' : (processedRows[0]?.Currency === 'EUR' ? '€' : '$')}
                                                    {(conversion !== 'none'
                                                        ? row.OriginalSalesprice * (rateTarget / rateBase)
                                                        : row.OriginalSalesprice
                                                    ).toFixed(2)}
                                                </td>
                                                <td className="margin-cell">
                                                    {conversion === 'usd-eur' ? '€' : conversion === 'eur-usd' ? '$' : (processedRows[0]?.Currency === 'EUR' ? '€' : '$')}
                                                    {row.MarginAmount.toFixed(2)}
                                                </td>
                                                <td className="price-cell">
                                                    {conversion === 'usd-eur' ? '€' : conversion === 'eur-usd' ? '$' : (processedRows[0]?.Currency === 'EUR' ? '€' : '$')}
                                                    {row.SalespriceWithMargin.toFixed(2)}
                                                </td>
                                                <td className="export-price-cell">
                                                    {conversion === 'usd-eur' ? '€' : conversion === 'eur-usd' ? '$' : (processedRows[0]?.Currency === 'EUR' ? '€' : '$')}
                                                    {row.DisplaySalesprice.toFixed(2)}
                                                </td>
                                                <td>{((row.Salesdiscount || 0) * 100).toFixed(1)}%</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="footer">
                <p>OCR to Excel Converter • Built with React & Vite</p>
            </footer>
        </div>
    );
}

export default App;
