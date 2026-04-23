import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFile = (e) => {
    const f = e.target.files[0];
    setFile(f);
    if (f) {
      setPreview(URL.createObjectURL(f));
    }
  };

  const upload = async () => {
    if (!file) return alert("Please select a file first");
    setLoading(true);
    const fd = new FormData();
    fd.append("bill", file);
    
    try {
      const res = await axios.post("http://localhost:8080/upload", fd);
      setReport(res.data);
    } catch (e) {
      console.error(e);
      alert("Audit Failed. Ensure your Go backend is running on port 8080.");
    } finally {
      setLoading(false);
    }
  };

  // Helper to format currency - Primitive Number usage to satisfy ESLint
  const formatMoney = (val) => {
    return Number(val).toLocaleString('en-ZA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-900">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-200">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-800 leading-none">MedAudit <span className="text-blue-600">AI</span></h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">South African Medical Auditor</p>
          </div>
        </div>
        <div className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full uppercase tracking-tighter">ZAR • Rands (R)</div>
      </nav>

      <div className="max-w-[1600px] mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT: PREVIEW PANE */}
        <div className="lg:col-span-6">
          <div className="bg-slate-800 rounded-3xl overflow-hidden shadow-2xl h-[85vh] flex items-center justify-center border-8 border-white sticky top-24">
            {preview ? (
              <iframe src={preview} className="w-full h-full" title="bill-preview" />
            ) : (
              <div className="text-center p-12 space-y-4">
                <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center mx-auto text-4xl">📄</div>
                <h3 className="text-white font-bold text-lg">Document Preview</h3>
                <p className="text-slate-400 text-xs max-w-xs mx-auto leading-relaxed">Upload a clear photo or PDF of your statement to begin analysis.</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: ANALYSIS PANE */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* UPLOAD BOX */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
            <h2 className="text-md font-bold mb-4 text-slate-800 uppercase tracking-tight">Step 1: Document Upload</h2>
            <div className="flex items-center gap-4">
              <input 
                type="file" 
                onChange={handleFile} 
                className="flex-1 text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                accept="image/*,application/pdf"
              />
              <button 
                onClick={upload}
                disabled={!file || loading}
                className={`px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                  loading ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-100'
                }`}
              >
                {loading ? "Analyzing..." : "Run Audit"}
              </button>
            </div>
          </div>

          {report && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
              
              {/* SUMMARY DASHBOARD */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-wider mb-1">Statement Total</p>
                  <p className="text-2xl font-black text-slate-800">R{formatMoney(report.total_amount)}</p>
                </div>
                <div className="bg-emerald-500 p-5 rounded-3xl shadow-xl shadow-emerald-100 ring-4 ring-emerald-50">
                  <p className="text-emerald-100 text-[10px] font-black uppercase tracking-wider mb-1">Recoverable Amount</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-white text-2xl font-black">R{formatMoney(report.potential_saving)}</span>
                    <span className="text-emerald-200 text-[10px] font-bold animate-pulse">🔥 Found</span>
                  </div>
                </div>
              </div>

              {/* FINDINGS LIST */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200">
                <h3 className="text-slate-800 font-bold text-sm flex items-center gap-2 mb-4">
                  <span className="text-rose-500">🚩</span> Audit Findings
                </h3>
                <div className="space-y-2">
                  {report.errors.map((err, i) => (
                    <div key={i} className="text-[11px] font-bold text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-normal flex gap-2">
                      <span className="text-blue-500">•</span> {err}
                    </div>
                  ))}
                </div>
              </div>

              {/* ENHANCED DATA TABLE WITH CODE ROW */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-bold text-xs uppercase tracking-widest text-slate-500">Statement Line Items</h3>
                  <span className="text-[10px] font-black bg-blue-100 text-blue-600 px-2 py-0.5 rounded uppercase">{report.items.length} Rows</span>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  <table className="w-full text-left">
                    <thead className="sticky top-0 bg-slate-50 shadow-sm z-10">
                      <tr className="text-[9px] uppercase text-slate-400 font-black tracking-widest">
                        <th className="px-6 py-3">Code</th>
                        <th className="px-6 py-3">Procedure</th>
                        <th className="px-6 py-3">ICD-10</th>
                        <th className="px-6 py-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {report.items.map((it, i) => (
                        <tr key={i} className="hover:bg-blue-50/50 transition-colors group">
                          <td className="px-6 py-4 text-[11px] font-mono font-bold text-slate-400">{it.code || "—"}</td>
                          <td className="px-6 py-4 text-[11px] font-bold text-slate-700 truncate max-w-[120px]">{it.service}</td>
                          <td className="px-6 py-4 text-[11px] font-mono text-blue-600 font-black uppercase tracking-tighter">{it.icd}</td>
                          <td className="px-6 py-4 text-[11px] font-black text-right text-slate-900">R{it.amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PREMIUM UPSELL */}
              {!report.is_premium && (
                <div className="p-8 rounded-3xl bg-slate-900 text-white shadow-2xl relative overflow-hidden group">
                  <div className="relative z-10">
                    <h4 className="text-xl font-black mb-1">Get your R{formatMoney(report.potential_saving)} back!</h4>
                    <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mb-6 leading-relaxed">
                      Unlock our legal appeal pack referencing the South African Medical Schemes Act.
                    </p>
                    <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-blue-900/20">
                      Unlock Full Report for R99.00
                    </button>
                  </div>
                  <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-blue-600 rounded-full blur-[80px] opacity-30 group-hover:opacity-50 transition-opacity"></div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;