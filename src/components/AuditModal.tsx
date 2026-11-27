import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface AuditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuditModal: React.FC<AuditModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedCompany = company.trim();
    const trimmedContact = contact.trim();

    if (!trimmedName || !trimmedCompany || !trimmedContact) {
      setError('Please complete your name, company name, and WhatsApp or email.');
      return;
    }

    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const looksLikePhone = /^[+\d][\d\s()-]{6,}$/.test(trimmedContact);

    if (!looksLikeEmail && !looksLikePhone) {
      setError('Please enter a valid WhatsApp number or email address.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setName('');
    setCompany('');
    setContact('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#03060D]/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl bg-[#0B1120] border border-[#00F0FF]/30 p-6 sm:p-7 shadow-2xl">
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <>
            <div className="text-xs font-mono font-semibold text-[#00F0FF] tracking-wider mb-2">
              FREE 15-MIN ASSESSMENT
            </div>
            <h3
              id="audit-modal-title"
              className="font-display text-2xl font-bold text-white tracking-tight mb-2"
            >
              Book Free 15-Min IT Audit
            </h3>
            <p className="text-sm text-slate-300 mb-6">
              Get a direct architecture & security review with your dedicated senior IT expert—no sales pitch, zero obligation.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="audit-name"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="audit-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tariq Al-Mansour"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F0FF]"
                />
              </div>

              <div>
                <label
                  htmlFor="audit-company"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Company Name
                </label>
                <input
                  id="audit-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Riyadh Logistics Co."
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F0FF]"
                />
              </div>

              <div>
                <label
                  htmlFor="audit-contact"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  WhatsApp or Email
                </label>
                <input
                  id="audit-contact"
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="+966 50 123 4567 or you@company.com"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F0FF]"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-[#F87171] font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#10B981] text-[#050811] font-display font-bold text-sm hover:brightness-110 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Request Free 15-Min Audit
              </button>
            </form>
          </>
        ) : (
          <div className="py-4 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6 text-[#10B981]" aria-hidden="true" />
            </div>
            <h3
              id="audit-modal-title"
              className="font-display text-2xl font-bold text-white"
            >
              Audit Request Confirmed
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Thank you, <strong className="text-white">{name}</strong>. Your 15-minute IT audit for{' '}
              <strong className="text-white">{company}</strong> is queued. Your senior IT architect will reach out via{' '}
              <span className="font-mono text-[#00F0FF]">{contact}</span> within 2 business hours.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Return to Command Center
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
