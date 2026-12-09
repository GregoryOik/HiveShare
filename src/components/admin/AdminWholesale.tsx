import React, { useState } from 'react';
import {
  Building2,
  Search,
  Download,
  ExternalLink,
  Mail,
  MessageSquare,
  Copy,
  Check,
  Trash2,
} from 'lucide-react';
import { WholesaleInquiry } from '../../lib/useAdminUsers';

interface AdminWholesaleProps {
  inquiries: WholesaleInquiry[];
  onUpdate: (id: string, data: Partial<WholesaleInquiry>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onShowToast: (msg: string) => void;
  onWhatsApp: (phone?: string, name?: string, ref?: string) => void;
  onComposeEmail: (inquiry: WholesaleInquiry) => void;
}

type WholesaleFilter = 'all' | 'new' | 'sample' | 'quote' | 'partner';

export function AdminWholesale({
  inquiries,
  onUpdate,
  onDelete,
  onShowToast,
  onWhatsApp,
  onComposeEmail,
}: AdminWholesaleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<WholesaleFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = inquiries.filter((inq) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      inq.companyName.toLowerCase().includes(q) ||
      inq.contactName.toLowerCase().includes(q) ||
      inq.email.toLowerCase().includes(q) ||
      inq.country.toLowerCase().includes(q) ||
      (inq.vatNumber || '').toLowerCase().includes(q) ||
      inq.refCode.toLowerCase().includes(q);

    if (!matchesSearch) return false;
    if (filter === 'new') return inq.status === 'new';
    if (filter === 'sample') return inq.inquiryType === 'sample';
    if (filter === 'quote') return inq.inquiryType === 'quote';
    if (filter === 'partner') return inq.status === 'partner';
    return true;
  });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    onShowToast('B2B buyer details copied to clipboard.');
  };

  const handleExportCSV = () => {
    const headers = [
      'Ref',
      'Type',
      'Status',
      'Company',
      'Country',
      'EU VAT',
      'Contact',
      'Email',
      'Phone',
      'Business Type',
      'Estimated Volume',
      'Incoterms',
      'Varietals',
      'Formats',
      'Created At',
    ];
    const rows = filtered.map((i) => [
      i.refCode,
      i.inquiryType,
      i.status,
      i.companyName,
      i.country,
      i.vatNumber || '',
      i.contactName,
      i.email,
      i.phone || '',
      i.businessType,
      i.estimatedVolume,
      i.incoterms,
      (i.varietals || []).join(' | '),
      (i.formats || []).join(' | '),
      i.createdAt,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `oikonomakos_b2b_pipeline_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onShowToast(`Exported ${filtered.length} B2B records to CSV.`);
  };

  const totalSamples = inquiries.filter((i) => i.inquiryType === 'sample').length;
  const totalQuotes = inquiries.filter((i) => i.inquiryType === 'quote').length;
  const totalPartners = inquiries.filter((i) => i.status === 'partner').length;

  return (
    <div className="space-y-6">
      {/* KPI Summary Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total B2B Inquiries', value: inquiries.length, accent: 'text-white' },
          { label: 'Sample Kits (€39)', value: totalSamples, accent: 'text-honey' },
          { label: 'Commercial Quotes', value: totalQuotes, accent: 'text-white' },
          { label: 'Confirmed B2B Partners', value: totalPartners, accent: 'text-honey' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-[#140E08] border border-honey/20 p-5 rounded-[2px] flex flex-col justify-between"
          >
            <div className="text-[9px] uppercase tracking-[0.22em] text-honey/60 font-bold">
              {kpi.label}
            </div>
            <div className={`font-display text-3xl mt-2 ${kpi.accent}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#140E08] border border-honey/20 p-4 rounded-[2px]">
        <div className="relative flex-1 max-w-md">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-honey/50" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search company, country, VAT, contact, ref..."
            className="w-full bg-black/60 border border-honey/20 pl-10 pr-4 py-2 text-xs text-white rounded-[2px] focus:outline-none focus:border-honey"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['all', 'All'],
              ['new', 'New'],
              ['sample', 'Sample Kits'],
              ['quote', 'Quotes'],
              ['partner', 'Partners'],
            ] as [WholesaleFilter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`px-3 py-1.5 text-[9px] uppercase tracking-wider font-bold rounded-[2px] border transition-colors ${
                filter === id
                  ? 'bg-honey text-[#0C0804] border-honey'
                  : 'bg-white/5 text-white/65 border-white/10 hover:border-honey/40'
              }`}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-1.5 bg-honey/15 border border-honey/35 hover:bg-honey hover:text-[#0C0804] text-honey text-[9px] uppercase tracking-wider font-bold rounded-[2px] transition-colors flex items-center gap-1.5 ml-1"
          >
            <Download size={11} /> Export B2B CSV
          </button>
        </div>
      </div>

      {/* Pipeline Table */}
      <div className="bg-[#140E08] border border-honey/20 rounded-[2px] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-honey/20 bg-black/60 text-[9px] uppercase tracking-widest text-honey/75 font-mono">
                <th className="py-4 px-5">Ref &amp; Type</th>
                <th className="py-4 px-5">Company &amp; EU VAT</th>
                <th className="py-4 px-5">Buyer Contact</th>
                <th className="py-4 px-5">Volume &amp; Specs</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-honey/10">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-white/45">
                    <Building2 size={28} className="mx-auto mb-2 text-honey/30" />
                    No wholesale inquiries match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((inq) => (
                  <tr key={inq.id} className="hover:bg-honey/5 transition-colors align-top">
                    <td className="py-4 px-5 whitespace-nowrap space-y-1.5">
                      <div className="font-mono text-honey font-bold">{inq.refCode}</div>
                      <span
                        className={`inline-block px-2 py-0.5 text-[8px] uppercase tracking-widest font-bold rounded-[2px] border ${
                          inq.inquiryType === 'sample'
                            ? 'bg-honey text-[#0C0804] border-honey'
                            : 'bg-white/5 text-white/80 border-white/20'
                        }`}
                      >
                        {inq.inquiryType === 'sample' ? 'Sample Kit €39' : 'Price Quote'}
                      </span>
                      <div className="text-[9px] text-white/40 font-mono">
                        {new Date(inq.createdAt).toLocaleDateString('en-GB')}
                      </div>
                    </td>

                    <td className="py-4 px-5 max-w-xs space-y-1">
                      <div className="font-semibold text-white text-sm">{inq.companyName}</div>
                      <div className="text-[11px] text-honey/80 uppercase tracking-wider font-medium">
                        {inq.country} · {inq.businessType}
                      </div>
                      {inq.vatNumber ? (
                        <a
                          href="https://ec.europa.eu/taxation_customs/vies/#/vat-validation"
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-mono text-white/70 hover:text-honey underline underline-offset-2"
                          title="Verify EU VAT in VIES"
                        >
                          VAT: {inq.vatNumber} <ExternalLink size={10} />
                        </a>
                      ) : (
                        <div className="text-[10px] text-white/35 italic">No VAT ID provided yet</div>
                      )}
                    </td>

                    <td className="py-4 px-5 space-y-1">
                      <div className="text-white font-medium">{inq.contactName}</div>
                      <div className="text-[11px] font-mono text-white/65">{inq.email}</div>
                      {inq.phone && <div className="text-[11px] text-white/50">{inq.phone}</div>}
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            inq.id,
                            `${inq.companyName}\n${inq.contactName}\n${inq.email}\n${inq.phone || ''}\nVAT: ${inq.vatNumber || 'N/A'}\n${inq.notes || ''}`
                          )
                        }
                        className="text-[9px] uppercase tracking-wider font-bold text-honey/75 hover:text-honey flex items-center gap-1 pt-1"
                      >
                        {copiedId === inq.id ? (
                          <>
                            <Check size={10} className="text-honey" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy size={10} /> Copy Buyer Card
                          </>
                        )}
                      </button>
                    </td>

                    <td className="py-4 px-5 max-w-sm space-y-2">
                      <div className="text-white font-medium">{inq.estimatedVolume}</div>
                      <div className="text-[10px] text-white/55">{inq.incoterms}</div>
                      <div className="flex flex-wrap gap-1">
                        {(inq.varietals || []).map((v) => (
                          <span
                            key={v}
                            className="px-1.5 py-0.5 bg-honey/10 border border-honey/25 text-honey text-[9px] rounded-[2px]"
                          >
                            {v}
                          </span>
                        ))}
                        {(inq.formats || []).map((f) => (
                          <span
                            key={f}
                            className="px-1.5 py-0.5 bg-white/5 border border-white/15 text-white/80 text-[9px] rounded-[2px]"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                      {inq.notes && (
                        <div className="text-[11px] text-white/65 italic border-l-2 border-honey/30 pl-2">
                          {inq.notes}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-5 whitespace-nowrap">
                      <select
                        value={inq.status}
                        onChange={async (e) => {
                          const status = e.target.value as WholesaleInquiry['status'];
                          await onUpdate(inq.id, { status });
                          onShowToast(`${inq.companyName} status updated to ${status.replace('_', ' ')}`);
                        }}
                        className="bg-black/70 border border-honey/30 text-honey text-[9px] uppercase tracking-widest font-bold px-2.5 py-1.5 rounded-[2px] outline-none cursor-pointer"
                      >
                        <option value="new">New Inquiry</option>
                        <option value="sample_sent">Sample Sent</option>
                        <option value="quoted">Quote Sent</option>
                        <option value="partner">Active Partner</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>

                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onWhatsApp(inq.phone, inq.contactName, inq.refCode)}
                          className="px-2 py-1.5 bg-white/5 hover:bg-honey hover:text-[#0C0804] text-white/80 text-[9px] uppercase tracking-wider font-bold rounded-[2px] border border-white/15 flex items-center gap-1 transition-colors"
                          title="WhatsApp Outreach"
                        >
                          <MessageSquare size={11} /> WA
                        </button>
                        <button
                          type="button"
                          onClick={() => onComposeEmail(inq)}
                          className="px-2.5 py-1.5 bg-honey/15 hover:bg-honey hover:text-[#0C0804] text-honey text-[9px] uppercase tracking-wider font-bold rounded-[2px] border border-honey/30 flex items-center gap-1 transition-colors"
                          title="Email B2B Buyer"
                        >
                          <Mail size={11} /> Email
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (confirm(`Remove B2B inquiry ${inq.refCode} (${inq.companyName})?`)) {
                              await onDelete(inq.id);
                              onShowToast(`Removed ${inq.refCode}`);
                            }
                          }}
                          className="p-1.5 bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-400 rounded-[2px] border border-white/10 transition-colors"
                          title="Delete Inquiry"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
