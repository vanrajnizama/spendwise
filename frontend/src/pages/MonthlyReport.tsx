import React, { useState, useEffect } from 'react';
import { FileText, Download, TrendingUp, TrendingDown, Award, MapPin, PieChart, CheckCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { apiRequest } from '../api/client';
import { MonthlyReportData } from '../types';
import { useToast } from '../context/ToastContext';

export const MonthlyReport: React.FC = () => {
  const { showToast } = useToast();

  const [month, setMonth] = useState<string>(new Date().toISOString().substring(0, 7));
  const [report, setReport] = useState<MonthlyReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReport() {
      setLoading(true);
      try {
        const res = await apiRequest<{ success: boolean; report: MonthlyReportData }>(`/reports/monthly?month=${month}`);
        if (res.success) {
          setReport(res.report);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchReport();
  }, [month]);

  const downloadPDFReport = () => {
    if (!report) return;

    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.setTextColor(16, 185, 129);
    doc.text('SpendWise — Monthly Financial Statement', 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Statement Period: ${report.month} | Account Holder: ${report.user.name}`, 14, 25);

    // Summary metrics box
    doc.setDrawColor(200);
    doc.setFillColor(245, 247, 250);
    doc.rect(14, 30, 182, 28, 'F');

    doc.setFontSize(10);
    doc.setTextColor(50);
    doc.text(`Total Income: INR ${report.totalIncome.toLocaleString()}`, 18, 38);
    doc.text(`Total Expenses: INR ${report.totalExpenses.toLocaleString()}`, 18, 45);
    doc.text(`Net Savings: INR ${report.netSavings.toLocaleString()} (${report.savingsRate}%)`, 18, 52);

    doc.text(`Avg Daily Spend: INR ${report.avgDailySpending.toLocaleString()}`, 110, 38);
    doc.text(`Budget Score: ${report.budgetPerformanceScore} / 100`, 110, 45);

    // Top Categories table
    const catData = report.topCategories.map((c) => [c.name, `INR ${c.amount.toLocaleString()}`, `${c.count} txns`]);
    autoTable(doc, {
      startY: 65,
      head: [['Top Spending Category', 'Total Spent', 'Transactions']],
      body: catData,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129] },
    });

    const finalY = (doc as any).lastAutoTable.finalY || 100;

    // Top Locations table
    const locData = report.topLocations.map((l) => [l.location, `INR ${l.amount.toLocaleString()}`, `${l.count} txns`]);
    autoTable(doc, {
      startY: finalY + 10,
      head: [['Top Merchant Location', 'Total Spent', 'Transactions']],
      body: locData,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
    });

    doc.save(`SpendWise_Monthly_Report_${report.month}.pdf`);
    showToast('Downloaded Monthly Financial Report PDF', 'success');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tracking-tight">
            Monthly Financial Statement
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Automated performance score, largest transactions, top locations, and budget audit.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
          />
          <button
            onClick={downloadPDFReport}
            disabled={!report}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs sm:text-sm shadow-md disabled:opacity-50"
          >
            <Download className="w-4 h-4" /> Download PDF Statement
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400">Compiling Financial Statement...</div>
      ) : !report ? (
        <div className="text-center py-16 text-slate-400">No report available for this month.</div>
      ) : (
        <>
          {/* Executive Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 border-l-4 border-l-emerald-500">
              <span className="text-xs font-semibold text-slate-400 uppercase">Total Income</span>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white font-outfit mt-1">
                ₹{report.totalIncome.toLocaleString()}
              </p>
            </div>

            <div className="glass-card p-5 border-l-4 border-l-rose-500">
              <span className="text-xs font-semibold text-slate-400 uppercase">Total Expenses</span>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white font-outfit mt-1">
                ₹{report.totalExpenses.toLocaleString()}
              </p>
            </div>

            <div className="glass-card p-5 border-l-4 border-l-violet-500">
              <span className="text-xs font-semibold text-slate-400 uppercase">Net Savings ({report.savingsRate}%)</span>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white font-outfit mt-1">
                ₹{report.netSavings.toLocaleString()}
              </p>
            </div>

            <div className="glass-card p-5 border-l-4 border-l-amber-500">
              <span className="text-xs font-semibold text-slate-400 uppercase">Budget Performance</span>
              <div className="flex items-center justify-between mt-1">
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white font-outfit">
                  {report.budgetPerformanceScore} / 100
                </p>
                <Award className="w-6 h-6 text-amber-500" />
              </div>
            </div>
          </div>

          {/* Key Insights & Highlights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Top Categories */}
            <div className="glass-card p-5 space-y-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Top Expense Categories</h3>
              <div className="space-y-2.5">
                {report.topCategories.map((c) => (
                  <div key={c.name} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{c.name}</span>
                    <span className="font-bold text-slate-900 dark:text-white font-outfit">₹{c.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Merchant Locations */}
            <div className="glass-card p-5 space-y-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Top Locations</h3>
              <div className="space-y-2.5">
                {report.topLocations.map((l) => (
                  <div key={l.location} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-blue-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{l.location}</span>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white font-outfit">₹{l.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Largest Transaction Card */}
            <div className="glass-card p-5 space-y-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Largest Transaction</h3>
              {report.largestTransaction ? (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
                    {report.largestTransaction.category_name}
                  </span>
                  <h4 className="font-bold text-lg text-slate-900 dark:text-white">{report.largestTransaction.description}</h4>
                  <p className="text-2xl font-extrabold text-rose-500 font-outfit">
                    -₹{report.largestTransaction.amount.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-400">Date: {report.largestTransaction.date} • {report.largestTransaction.payment_method}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-400">No transaction recorded for this month.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
