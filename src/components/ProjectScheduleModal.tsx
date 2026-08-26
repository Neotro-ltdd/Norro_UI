import React, { useMemo, useState } from 'react';
import {
  X,
  Download,
  FileText,
  FileSpreadsheet,
  Calendar,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Project, TakingOffItem } from '../types/takingOff';

interface ProjectScheduleModalProps {
  isOpen: boolean;
  project: Project;
  items: TakingOffItem[];
  onClose: () => void;
}

interface ScheduleActivity {
  code: string;
  name: string;
  durationWeeks: number;
  startDate: string;
  endDate: string;
  category: 'milestone' | 'procurement' | 'structural' | 'envelope' | 'mep' | 'finishes';
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string; bar: string }> = {
  milestone: { bg: 'bg-brand-500/15', text: 'text-brand-400', bar: 'bg-brand-500' },
  procurement: { bg: 'bg-brand-500/15', text: 'text-brand-400', bar: 'bg-brand-500' },
  structural: { bg: 'bg-navy-500/15', text: 'text-navy-300', bar: 'bg-navy-500' },
  envelope: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', bar: 'bg-emerald-500' },
  mep: { bg: 'bg-teal-500/15', text: 'text-teal-400', bar: 'bg-teal-500' },
  finishes: { bg: 'bg-indigo-500/15', text: 'text-indigo-400', bar: 'bg-indigo-400' },
};

function generateScheduleFromProject(project: Project, items: TakingOffItem[]): ScheduleActivity[] {
  const startDate = new Date(project.startDate || Date.now());
  const addWeeks = (date: Date, weeks: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + weeks * 7);
    return d;
  };
  const formatDate = (d: Date) => d.toISOString().split('T')[0];
  const fmtDisplay = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });

  let cursor = new Date(startDate);

  const activities: ScheduleActivity[] = [
    { code: 'A1', name: 'Mobilization & Site Setup', durationWeeks: 2, startDate: formatDate(cursor), endDate: formatDate(addWeeks(cursor, 2)), category: 'milestone' },
  ];
  cursor = addWeeks(cursor, 2);

  activities.push(
    { code: 'A2', name: 'Prepare & Issue Procurement Schedule', durationWeeks: 2, startDate: formatDate(cursor), endDate: formatDate(addWeeks(cursor, 2)), category: 'procurement' },
  );
  cursor = addWeeks(cursor, 2);

  // Check if there are substructure items
  const hasSubstructure = items.some(i => i.boqSection?.includes('Substructure'));
  const hasSuperstructure = items.some(i => i.boqSection?.includes('Superstructure'));
  const hasFinishes = items.some(i => i.boqSection?.includes('Finishes'));
  const hasServices = items.some(i => i.boqSection?.includes('Services'));
  const hasExternal = items.some(i => i.boqSection?.includes('External'));

  activities.push(
    { code: 'A3', name: 'Long-Lead Item Ordering (per Procurement Schedule)', durationWeeks: 6, startDate: formatDate(cursor), endDate: formatDate(addWeeks(cursor, 6)), category: 'procurement' },
  );
  cursor = addWeeks(cursor, 4);

  if (hasSubstructure) {
    activities.push(
      { code: 'A4', name: 'Substructure Works', durationWeeks: 8, startDate: formatDate(cursor), endDate: formatDate(addWeeks(cursor, 8)), category: 'structural' },
    );
    cursor = addWeeks(cursor, 6);
  }

  if (hasSuperstructure || items.length > 0) {
    activities.push(
      { code: `A${activities.length + 1}`, name: 'Superstructure — Frame & Walling', durationWeeks: 8, startDate: formatDate(cursor), endDate: formatDate(addWeeks(cursor, 8)), category: 'structural' },
    );
    cursor = addWeeks(cursor, 7);

    activities.push(
      { code: `A${activities.length + 1}`, name: 'Roofing Works', durationWeeks: 6, startDate: formatDate(cursor), endDate: formatDate(addWeeks(cursor, 6)), category: 'envelope' },
    );
    cursor = addWeeks(cursor, 5);
  }

  if (hasServices || items.length > 0) {
    activities.push(
      { code: `A${activities.length + 1}`, name: 'MEP Rough-In & Installation', durationWeeks: 12, startDate: formatDate(cursor), endDate: formatDate(addWeeks(cursor, 12)), category: 'mep' },
    );
    cursor = addWeeks(cursor, 8);
  }

  activities.push(
    { code: `A${activities.length + 1}`, name: 'Doors, Windows & Ironmongery', durationWeeks: 6, startDate: formatDate(cursor), endDate: formatDate(addWeeks(cursor, 6)), category: 'envelope' },
  );
  cursor = addWeeks(cursor, 4);

  if (hasFinishes || items.length > 0) {
    activities.push(
      { code: `A${activities.length + 1}`, name: 'Finishes — Tiling, Painting, Ceilings', durationWeeks: 8, startDate: formatDate(cursor), endDate: formatDate(addWeeks(cursor, 8)), category: 'finishes' },
    );
    cursor = addWeeks(cursor, 6);
  }

  if (hasExternal) {
    activities.push(
      { code: `A${activities.length + 1}`, name: 'External Works & Landscaping', durationWeeks: 6, startDate: formatDate(cursor), endDate: formatDate(addWeeks(cursor, 6)), category: 'finishes' },
    );
    cursor = addWeeks(cursor, 5);
  }

  activities.push(
    { code: `A${activities.length + 1}`, name: 'Snagging, Testing & Handover', durationWeeks: 2, startDate: formatDate(cursor), endDate: formatDate(addWeeks(cursor, 2)), category: 'milestone' },
  );

  return activities;
}

function getMonthColumns(activities: ScheduleActivity[]) {
  if (activities.length === 0) return [];
  const allDates = activities.flatMap(a => [new Date(a.startDate), new Date(a.endDate)]);
  const minDate = new Date(Math.min(...allDates.map(d => d.getTime())));
  const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())));

  const months: { label: string; key: string; date: Date }[] = [];
  let current = new Date(minDate.getFullYear(), minDate.getMonth(), 1);

  while (current <= maxDate) {
    months.push({
      label: current.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
      key: `${current.getFullYear()}-${current.getMonth()}`,
      date: new Date(current),
    });
    current.setMonth(current.getMonth() + 1);
  }

  return months;
}

function getBarPosition(activity: ScheduleActivity, monthColumns: { date: Date }[], totalMonths: number) {
  const start = new Date(activity.startDate);
  const end = new Date(activity.endDate);
  const firstMonth = monthColumns[0]?.date || start;

  const totalDays = (monthColumns[monthColumns.length - 1]?.date.getTime() || end.getTime()) - firstMonth.getTime();
  const startOffset = (start.getTime() - firstMonth.getTime()) / totalDays * 100;
  const barWidth = (end.getTime() - start.getTime()) / totalDays * 100;

  return { left: `${Math.max(0, startOffset)}%`, width: `${Math.max(2, barWidth)}%` };
}

function downloadCSV(project: Project, activities: ScheduleActivity[]) {
  let csv = `PROJECT SCHEDULE — PROGRAMME OF WORKS\n`;
  csv += `Project: ${project.name} | Ref: ${project.projectCode} | Site Commencement: ${project.startDate || 'TBD'}\n`;
  csv += `Norro QS — Project Management\n\n`;
  csv += `Ref,Activity,Duration (Weeks),Start Date,End Date,Category\n`;

  for (const a of activities) {
    csv += `${a.code},"${a.name}",${a.durationWeeks},${a.startDate},${a.endDate},${a.category}\n`;
  }

  csv += `\nNotes: Durations are estimated in working weeks and overlap where trades can run concurrently.\n`;
  csv += `Generated by Norro QS — Quantity Surveying Intelligence\n`;

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${project.projectCode}_Project_Schedule.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function downloadPDF(project: Project, activities: ScheduleActivity[], monthColumns: { label: string; date: Date }[]) {
  const firstMonth = monthColumns[0]?.date || new Date();
  const lastMonth = monthColumns[monthColumns.length - 1]?.date || new Date();
  const totalDays = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0).getTime() - firstMonth.getTime();

  let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Project Schedule — ${project.name}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10px; color: #1a1a1a; }
    .page { padding: 30px 40px; max-width: 297mm; }
    .header { border-bottom: 3px solid #0A1628; padding-bottom: 12px; margin-bottom: 15px; }
    .header h1 { font-size: 18px; font-weight: 900; color: #0A1628; text-transform: uppercase; letter-spacing: 0.5px; }
    .header .meta { font-size: 10px; color: #666; margin-top: 3px; }
    .header .meta strong { color: #0A1628; }
    .header .right { float: right; text-align: right; font-size: 10px; color: #666; }
    .header .right strong { color: #0A1628; }
    table { width: 100%; border-collapse: collapse; }
    .activity-table { width: 45%; }
    .gantt-table { width: 55%; }
    th { background: #0A1628; color: white; padding: 5px 8px; text-align: left; font-weight: 600; font-size: 9px; text-transform: uppercase; }
    td { padding: 4px 8px; border-bottom: 1px solid #e5e7eb; font-size: 9px; }
    tr:nth-child(even) td { background: #f8fafc; }
    .bar { height: 14px; border-radius: 3px; position: relative; }
    .bar-milestone { background: #1D9E75; }
    .bar-procurement { background: #d97706; }
    .bar-structural { background: #0A1628; }
    .bar-envelope { background: #059669; }
    .bar-mep { background: #0d9488; }
    .bar-finishes { background: #818cf8; }
    .key { display: flex; gap: 15px; margin-top: 12px; font-size: 9px; flex-wrap: wrap; }
    .key-item { display: flex; align-items: center; gap: 4px; }
    .key-dot { width: 10px; height: 10px; border-radius: 2px; }
    .notes { margin-top: 15px; font-size: 9px; color: #666; line-height: 1.5; }
    .procurement-note { background: #fef3c7; border-left: 3px solid #1D9E75; padding: 8px 12px; margin-top: 12px; font-size: 9px; line-height: 1.5; }
    .footer { margin-top: 20px; border-top: 2px solid #0A1628; padding-top: 8px; display: flex; justify-content: space-between; font-size: 8px; color: #999; }
    @media print { .page { padding: 15px 25px; } }
  </style>
</head>
<body>
<div class="page">
  <div class="header">
    <div class="right"><strong>NORRO QS</strong><br>Project Management</div>
    <h1>Project Schedule — Programme of Works</h1>
    <div class="meta">
      Project: <strong>${project.name}</strong> | Ref: <strong>${project.projectCode}</strong> | Site Commencement: <strong>${project.startDate || 'TBD'}</strong>
    </div>
  </div>

  <table style="width:100%;table-layout:fixed;">
    <colgroup>
      <col style="width:5%">
      <col style="width:25%">
      <col style="width:4%">
      <col style="width:8%">
      <col style="width:8%">
      <col style="width:50%">
    </colgroup>
    <thead>
      <tr>
        <th style="background:#1b3556"></th>
        <th style="background:#1b3556">Activity</th>
        <th style="background:#1b3556;text-align:center">Wks</th>
        <th style="background:#1b3556">Start</th>
        <th style="background:#1b3556">End</th>
        ${monthColumns.map(m => `<th style="background:#0A1628;text-align:center;font-size:8px;">${m.label}</th>`).join('')}
      </tr>
    </thead>
    <tbody>`;

  for (const a of activities) {
    const start = new Date(a.startDate);
    const end = new Date(a.endDate);
    const startOffset = (start.getTime() - firstMonth.getTime()) / totalDays * 100;
    const barWidth = Math.max(3, (end.getTime() - start.getTime()) / totalDays * 100);

    const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });

    html += `<tr>
      <td style="font-weight:700;color:#0A1628;">${a.code}</td>
      <td style="font-weight:500;">${a.name}</td>
      <td style="text-align:center;font-weight:600;">${a.durationWeeks}</td>
      <td style="font-size:8px;">${fmtDate(start)}</td>
      <td style="font-size:8px;">${fmtDate(end)}</td>
      <td style="padding:4px 0;">
        <div style="position:relative;height:14px;width:100%;">
          <div class="bar bar-${a.category}" style="position:absolute;left:${startOffset}%;width:${barWidth}%;"></div>
        </div>
      </td>
    </tr>`;
  }

  html += `</tbody></table>

  <div class="key">
    <div class="key-item"><div class="key-dot" style="background:#1D9E75"></div><strong>Procurement Milestone</strong></div>
    <div class="key-item"><div class="key-dot" style="background:#d97706"></div><em>Long-Lead Ordering Window</em></div>
    <div class="key-item"><div class="key-dot" style="background:#0A1628"></div><strong>Structural Works</strong></div>
    <div class="key-item"><div class="key-dot" style="background:#059669"></div>Secondary Structure / Envelope</div>
    <div class="key-item"><div class="key-dot" style="background:#0d9488"></div><strong>MEP Installation</strong></div>
    <div class="key-item"><div class="key-dot" style="background:#818cf8"></div>Finishes & External Works</div>
  </div>

  <div class="procurement-note">
    <strong>How this drives procurement:</strong> Activity A2 — "Prepare & Issue Procurement Schedule" — is programmed for Weeks 1–2 of the project, immediately after mobilization. It must be completed before Activity A3 (Long-Lead Item Ordering) can start, since every order-by date on the Procurement Schedule is calculated backward from this programme's activity start dates minus the item's lead time. Any slippage in A1–A2 pushes every subsequent order-by date, so this programme should be issued and locked before procurement planning begins.
  </div>

  <div class="notes">
    Notes: Durations are estimated in working weeks and overlap where trades can run concurrently. This programme should be reviewed and re-baselined monthly; any date changes must be reflected in the Procurement Schedule and Material Schedule to keep order-by dates and delivery windows aligned.
  </div>

  <div class="footer">
    <div>Generated by Norro QS — Quantity Surveying Intelligence</div>
    <div>${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
  </div>
</div>
</body></html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
    setTimeout(() => win.print(), 500);
  }
}

export const ProjectScheduleModal: React.FC<ProjectScheduleModalProps> = ({
  isOpen,
  project,
  items,
  onClose
}) => {
  const [scrollOffset, setScrollOffset] = useState(0);

  const activities = useMemo(() => generateScheduleFromProject(project, items), [project, items]);
  const monthColumns = useMemo(() => {
    if (activities.length === 0) return [];
    const allDates = activities.flatMap(a => [new Date(a.startDate), new Date(a.endDate)]);
    const minDate = new Date(Math.min(...allDates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())));

    const months: { label: string; date: Date }[] = [];
    let current = new Date(minDate.getFullYear(), minDate.getMonth(), 1);

    while (current <= maxDate) {
      months.push({
        label: current.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
        date: new Date(current),
      });
      current.setMonth(current.getMonth() + 1);
    }
    return months;
  }, [activities]);

  if (!isOpen) return null;

  const firstMonth = monthColumns[0]?.date || new Date();
  const lastMonthDate = monthColumns[monthColumns.length - 1]?.date || new Date();
  const totalDays = new Date(lastMonthDate.getFullYear(), lastMonthDate.getMonth() + 1, 0).getTime() - firstMonth.getTime();

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex flex-col font-sans">
      {/* Header Bar */}
      <div className="h-14 px-6 bg-surface-dark border-b border-surface-edge/30 flex items-center justify-between text-white shrink-0">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-brand-500/15 rounded-xl border border-brand-500/30">
            <Calendar className="w-4 h-4 text-brand-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Project Schedule — Programme of Works</h2>
            <p className="text-[10px] text-white/30">{project.name} • {project.projectCode} • Commencement: {project.startDate || 'TBD'}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => downloadPDF(project, activities, monthColumns)}
            className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-navy-900 font-bold text-xs rounded-xl flex items-center space-x-2 shadow-glow transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Download PDF</span>
          </button>

          <button
            onClick={() => downloadCSV(project, activities)}
            className="px-4 py-2 bg-surface-card hover:bg-surface-hover text-white/80 font-bold text-xs rounded-xl border border-surface-edge/30 flex items-center space-x-2 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Download CSV</span>
          </button>

          <div className="h-6 w-px bg-surface-edge/30 mx-1" />

          <button
            onClick={onClose}
            className="p-2 text-white/30 hover:text-white rounded-xl hover:bg-surface-card/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Gantt Chart Content */}
      <div className="flex-1 overflow-auto p-6">
        {activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
            <div className="w-16 h-16 bg-surface-card rounded-2xl flex items-center justify-center border border-surface-edge/30">
              <AlertCircle className="w-8 h-8 text-white/20" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">No Activities to Schedule</h3>
              <p className="text-xs text-white/30 mt-1 max-w-sm">
                Add take-off items to this project first. The schedule will be generated from your project data.
              </p>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto space-y-4">
            {/* Schedule Header */}
            <div className="glass-panel p-5 rounded-2xl border-l-4 border-l-brand-500 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-white tracking-tight">PROJECT SCHEDULE — PROGRAMME OF WORKS</h3>
                <p className="text-xs text-white/40 mt-1">
                  Project: <strong className="text-white">{project.name}</strong> | Ref: <strong className="text-white">{project.projectCode}</strong> | Site Commencement: <strong className="text-white">{project.startDate || 'TBD'}</strong>
                </p>
              </div>
              <div className="text-right text-xs text-white/30 shrink-0">
                <div className="font-bold text-brand-400">NORRO QS</div>
                <div>Project Management</div>
              </div>
            </div>

            {/* Gantt Chart Table */}
            <div className="glass-panel rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs" style={{ minWidth: '900px' }}>
                  <thead>
                    <tr>
                      <th className="py-2.5 px-3 bg-surface-dark text-white/40 uppercase tracking-wider text-[10px] font-bold w-[4%] text-center">Ref</th>
                      <th className="py-2.5 px-3 bg-surface-dark text-white/40 uppercase tracking-wider text-[10px] font-bold w-[24%]">Activity</th>
                      <th className="py-2.5 px-3 bg-surface-dark text-white/40 uppercase tracking-wider text-[10px] font-bold w-[5%] text-center">Wks</th>
                      <th className="py-2.5 px-3 bg-surface-dark text-white/40 uppercase tracking-wider text-[10px] font-bold w-[8%]">Start</th>
                      <th className="py-2.5 px-3 bg-surface-dark text-white/40 uppercase tracking-wider text-[10px] font-bold w-[8%]">End</th>
                      {monthColumns.map((m, i) => (
                        <th key={i} className="py-2.5 px-2 bg-surface-dark text-white/50 text-center text-[9px] font-bold border-l border-surface-edge/20 min-w-[80px]">
                          {m.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-edge/15">
                    {activities.map((a, idx) => {
                      const start = new Date(a.startDate);
                      const end = new Date(a.endDate);
                      const startOffset = (start.getTime() - firstMonth.getTime()) / totalDays * 100;
                      const barWidth = Math.max(3, (end.getTime() - start.getTime()) / totalDays * 100);
                      const colors = CATEGORY_COLORS[a.category];

                      const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' });

                      return (
                        <tr key={idx} className="hover:bg-surface-card/20 transition-colors">
                          <td className="py-2.5 px-3 font-mono font-bold text-brand-400 text-center">{a.code}</td>
                          <td className="py-2.5 px-3 text-white/80 font-medium">{a.name}</td>
                          <td className="py-2.5 px-3 text-center font-bold text-white/60">{a.durationWeeks}</td>
                          <td className="py-2.5 px-3 text-white/40 font-mono text-[10px]">{fmtDate(start)}</td>
                          <td className="py-2.5 px-3 text-white/40 font-mono text-[10px]">{fmtDate(end)}</td>
                          {/* Gantt bar cells */}
                          {monthColumns.map((m, mi) => {
                            const monthStart = m.date.getTime();
                            const monthEnd = new Date(m.date.getFullYear(), m.date.getMonth() + 1, 0).getTime();

                            // Check if this activity spans this month
                            const actStart = start.getTime();
                            const actEnd = end.getTime();
                            const overlaps = actStart <= monthEnd && actEnd >= monthStart;

                            // Calculate bar position within this month cell
                            const cellWidth = 100 / monthColumns.length;
                            const barStartPct = Math.max(0, (actStart - monthStart) / (monthEnd - monthStart) * cellWidth);
                            const barEndPct = Math.min(cellWidth, (actEnd - monthStart) / (monthEnd - monthStart) * cellWidth);
                            const barInCellWidth = Math.max(0, barEndPct - barStartPct);

                            return (
                              <td key={mi} className="py-1.5 px-0 border-l border-surface-edge/10 relative">
                                {overlaps && barInCellWidth > 0 && (
                                  <div
                                    className={`h-3.5 rounded-sm ${colors.bar} opacity-80`}
                                    style={{
                                      marginLeft: `${barStartPct}%`,
                                      width: `${barInCellWidth}%`,
                                    }}
                                  />
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Key */}
            <div className="flex flex-wrap items-center gap-4 text-[10px] px-2">
              <span className="text-white/30 font-bold uppercase tracking-wider">KEY:</span>
              {Object.entries(CATEGORY_COLORS).map(([key, val]) => (
                <div key={key} className="flex items-center space-x-1.5">
                  <div className={`w-3 h-3 rounded-sm ${val.bar}`} />
                  <span className="text-white/50 capitalize">{key === 'mep' ? 'MEP Installation' : key === 'envelope' ? 'Secondary Structure / Envelope' : key === 'finishes' ? 'Finishes & External Works' : key}</span>
                </div>
              ))}
            </div>

            {/* Procurement Note */}
            <div className="glass-panel p-4 rounded-xl border-l-4 border-l-brand-500 bg-brand-500/5">
              <p className="text-[11px] text-white/60 leading-relaxed">
                <strong className="text-brand-400">How this drives procurement:</strong> Activity A2 — "Prepare & Issue Procurement Schedule" — is programmed for Weeks 1–2 of the project, immediately after mobilization. It must be completed before Activity A3 (Long-Lead Item Ordering) can start, since every order-by date on the Procurement Schedule is calculated backward from this programme's activity start dates minus the item's lead time. Any slippage in A1–A2 pushes every subsequent order-by date, so this programme should be issued and locked before procurement planning begins.
              </p>
            </div>

            {/* Notes */}
            <p className="text-[10px] text-white/30 px-2">
              Notes: Durations are estimated in working weeks and overlap where trades can run concurrently. This programme should be reviewed and re-baselined monthly; any date changes must be reflected in the Procurement Schedule and Material Schedule to keep order-by dates and delivery windows aligned.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
