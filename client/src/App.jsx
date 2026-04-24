import React, { useState, useEffect } from 'react';
import { 
  Network, Loader2, Send, Trash2, Database, AlertCircle,
  User, Mail, Hash, Layers, AlertTriangle, CheckCircle2, 
  RefreshCw, Copy, Check, Info
} from 'lucide-react';

function App() {
  const [inputData, setInputData] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [copiedStates, setCopiedStates] = useState({});
  const [toast, setToast] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/bfhl';

  const parseInput = (text) => {
    return text.split(/[\n,]+/).map(s => s.trim()).filter(s => s.length > 0);
  };

  const handleSubmit = async () => {
    const data = parseInput(inputData);
    
    setIsLoading(true);
    setError(null);
    setResult(null);
    setToast(false);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ data })
      });

      const resData = await response.json();

      if (!response.ok || resData.is_success === false) {
        throw new Error(resData.message || "Failed to process graph. Invalid input.");
      }

      setResult(resData);
      setToast(true);
      setTimeout(() => setToast(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSampleData = () => {
    const sample = "A->B\nA->C\nB->D\nB->D\nE->F\nF->E\nhello\nA->A\nD->B";
    setInputData(sample);
    setError(null);
  };

  const clearData = () => {
    setInputData('');
    setResult(null);
    setError(null);
    setToast(false);
  };

  const handleCopy = (jsonString, index) => {
    navigator.clipboard.writeText(jsonString);
    setCopiedStates(prev => ({...prev, [index]: true}));
    setTimeout(() => {
      setCopiedStates(prev => ({...prev, [index]: false}));
    }, 2000);
  };

  return (
    <div className="app-container">
      {/* Toast Notification */}
      <div className={`toast ${toast ? 'toast-visible' : ''}`}>
        <CheckCircle2 size={20} /> Successfully processed graph!
      </div>

      <div className="header">
        <h1>Bajaj Full Stack Challenge</h1>
        <p>Hierarchy Graph Processor</p>
      </div>

      <div className="glass-panel main-panel animate-in">
        <div className="input-section">
          <div>
            <label className="input-label">Graph Nodes Input</label>
            <textarea 
              value={inputData}
              onChange={(e) => setInputData(e.target.value)}
              placeholder={"Enter nodes separated by commas or new lines.\nExample:\nA->B\nA->C\nB->D"}
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="alert-error">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          <div className="button-group">
            <button 
              className="btn-primary" 
              onClick={handleSubmit} 
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="spinner" size={20} /> : <Send size={20} />}
              {isLoading ? "Processing..." : "Process Graph"}
            </button>
            
            <button 
              className="btn-secondary" 
              onClick={loadSampleData}
              disabled={isLoading}
            >
              <Database size={20} />
              Load Sample
            </button>
            
            <button 
              className="btn-danger" 
              onClick={clearData}
              disabled={isLoading || (!inputData && !result && !error)}
            >
              <Trash2 size={20} />
              Clear
            </button>
          </div>
        </div>
      </div>

      {!result && !isLoading && !error && (
        <div className="empty-state animate-in" style={{ animationDelay: '0.1s' }}>
          <Info size={40} style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }} />
          <h3>Ready to Process</h3>
          <p>Enter your directed edges in the text box above or load the sample data to generate the hierarchy.</p>
        </div>
      )}

      {result && (
        <div className="results-container">
          <h2 className="section-title"><CheckCircle2 color="var(--success-color)" /> Processing Results</h2>
          
          <div className="results-grid">
            <div className="glass-panel info-card animate-in" style={{ animationDelay: '0.1s' }}>
              <h3><User size={16} /> User Details</h3>
              <div className="info-value text-break">{result.user_id}</div>
              
              <h3 style={{ marginTop: '0.5rem' }}><Mail size={16} /> Email</h3>
              <div className="info-value text-break">{result.email_id}</div>
              
              <h3 style={{ marginTop: '0.5rem' }}><Hash size={16} /> Roll Number</h3>
              <div className="info-value text-break">{result.college_roll_number}</div>
            </div>

            <div className="glass-panel info-card animate-in" style={{ animationDelay: '0.2s' }}>
              <h3><Layers size={16} /> Graph Summary</h3>
              
              <div className="summary-row">
                <span className="text-muted">Total Trees</span>
                <span className="info-value">{result.summary.total_trees}</span>
              </div>
              
              <div className="summary-row">
                <span className="text-muted">Total Cycles</span>
                <span className="info-value">{result.summary.total_cycles}</span>
              </div>
              
              <div className="summary-row">
                <span className="text-muted">Largest Tree Root</span>
                <span className="info-value accent-text">
                  {result.summary.largest_tree_root || 'N/A'}
                </span>
              </div>
            </div>

            <div className="glass-panel info-card animate-in" style={{ animationDelay: '0.3s' }}>
              <h3><AlertTriangle size={16} /> Discarded Edges</h3>
              
              <div style={{ marginTop: '0.5rem' }}>
                <span className="text-muted d-block mb-1">Invalid Entries</span>
                {result.invalid_entries.length > 0 ? (
                  <div className="badge-container">
                    {result.invalid_entries.map((inv, idx) => (
                      <span key={idx} className="badge badge-invalid">{inv}</span>
                    ))}
                  </div>
                ) : (
                  <span className="text-muted small">None</span>
                )}
              </div>

              <div style={{ marginTop: '1rem' }}>
                <span className="text-muted d-block mb-1">Duplicate Edges</span>
                {result.duplicate_edges.length > 0 ? (
                  <div className="badge-container">
                    {result.duplicate_edges.map((dup, idx) => (
                      <span key={idx} className="badge badge-duplicate">{dup}</span>
                    ))}
                  </div>
                ) : (
                  <span className="text-muted small">None</span>
                )}
              </div>
            </div>
          </div>

          <h2 className="section-title" style={{ marginTop: '2rem' }}><Network color="var(--accent-color)" /> Hierarchies</h2>
          
          {result.hierarchies.length === 0 ? (
            <div className="glass-panel text-center text-muted animate-in">
              No hierarchies discovered from valid inputs.
            </div>
          ) : (
            <div className="hierarchy-grid">
              {result.hierarchies.map((h, index) => {
                const jsonStr = JSON.stringify(h.tree, null, 2);
                return (
                  <div key={index} className="glass-panel info-card p-4 animate-in" style={{ animationDelay: `${0.1 * index}s` }}>
                    <div className="flex-between">
                      <h3 className="root-title">Root: {h.root}</h3>
                      <div className="badge-container">
                        {h.has_cycle && <span className="badge badge-cycle"><RefreshCw size={12} className="inline-icon"/> Cyclic</span>}
                        {h.depth !== undefined && <span className="badge badge-depth">Depth: {h.depth}</span>}
                      </div>
                    </div>
                    
                    <div className="tree-container">
                      <button 
                        className="btn-icon copy-btn" 
                        onClick={() => handleCopy(jsonStr, index)}
                        title="Copy to clipboard"
                      >
                        {copiedStates[index] ? <Check size={16} color="var(--success-color)"/> : <Copy size={16} />}
                      </button>
                      <div className="tree-view">
                        {jsonStr}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <footer>
        <p>Built by <strong>Akash Bodanapati</strong></p>
      </footer>
    </div>
  );
}

export default App;
