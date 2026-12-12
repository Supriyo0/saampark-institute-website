import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Award, CheckCircle2, Search, XCircle } from 'lucide-react';
import { publicApi } from '../api/publicApi';
import type { CertificateVerificationData } from '../types/api';

export function VerifyCertificatePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const [certificateNumber, setCertificateNumber] = useState(initialCode);
  const [result, setResult] = useState<CertificateVerificationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const verify = useCallback(async (code: string) => {
    const trimmed = code.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await publicApi.verifyCertificate(trimmed);
      setResult(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Certificate not found.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      verify(initialCode);
    }
  }, [initialCode, verify]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certificateNumber.trim()) return;
    setSearchParams({ code: certificateNumber.trim() });
    verify(certificateNumber);
  };

  return (
    <div className="px-3 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-3xl glass-panel p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-[#0B2545]/10 flex items-center justify-center">
              <Award className="h-6 w-6 text-[#2E8B00]" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545]">
                Verify Certificate
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                Enter a Saampark Institute certificate number to check live authenticity.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={certificateNumber}
                onChange={(e) => setCertificateNumber(e.target.value)}
                placeholder="e.g. CERT-ARGON-2026-PHYS401-0042"
                className="w-full rounded-2xl bg-white/85 border border-white px-10 py-3 text-sm text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2E8B00]/40"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !certificateNumber.trim()}
              className="rounded-2xl bg-gradient-to-r from-[#2E8B00] to-[#52B700] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-105 disabled:opacity-50 transition"
            >
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </form>
        </div>

        {error && (
          <div className="rounded-3xl glass-panel border-red-200 bg-red-50/75 p-6 flex items-start gap-3">
            <XCircle className="h-6 w-6 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-base font-bold text-red-900">
                Verification Failed
              </h2>
              <p className="text-sm text-red-700 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {result && (
          <div className="rounded-3xl glass-panel-strong p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5">
                {result.valid ? (
                  <CheckCircle2 className="h-7 w-7 text-[#2E8B00]" />
                ) : (
                  <XCircle className="h-7 w-7 text-red-600" />
                )}
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#0B2545]">
                    {result.valid ? 'Authentic Certificate' : 'Certificate Revoked / Invalid'}
                  </h2>
                  <p className="text-xs font-semibold text-slate-500">
                    {result.certificateNumber}
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  result.status === 'ISSUED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {result.status}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-white/70 text-sm">
              <div>
                <p className="text-xs text-slate-500">Student Name</p>
                <p className="font-bold text-[#0B2545]">{result.studentName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Student Code</p>
                <p className="font-bold text-[#0B2545]">{result.studentCode}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Course</p>
                <p className="font-bold text-[#0B2545]">
                  {result.courseTitle} ({result.courseCode})
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Issued Date</p>
                <p className="font-bold text-[#0B2545]">
                  {new Date(result.issuedAt).toLocaleDateString('en-IN', {
                    dateStyle: 'long',
                  })}
                </p>
              </div>
            </div>

            {result.revokedAt && (
              <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs text-red-800">
                Revoked on {new Date(result.revokedAt).toLocaleDateString('en-IN')}
                {result.revocationReason ? ` — ${result.revocationReason}` : ''}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
