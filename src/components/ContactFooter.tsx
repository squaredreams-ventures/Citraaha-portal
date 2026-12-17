import { type FormEvent, useState } from 'react';
import { Check } from 'lucide-react';
import { BRAND_LOGO } from '../data/citraahaData';

interface InquiryFormState {
  name: string;
  email: string;
  message: string;
}

const INITIAL_FORM: InquiryFormState = {
  name: '',
  email: '',
  message: '',
};

export function ContactFooter() {
  const [form, setForm] = useState<InquiryFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof InquiryFormState, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (values: InquiryFormState) => {
    const nextErrors: Partial<Record<keyof InquiryFormState, string>> = {};
    if (!values.name.trim()) nextErrors.name = 'Name is required.';
    if (!values.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'Valid email is required.';
    }
    if (!values.message.trim()) nextErrors.message = 'Please add a short note.';
    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  return (
    <>
      <section id="contact" className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#F5F5F7] p-7 sm:p-10">
            <div className="text-center">
              <h2 className="text-3xl font-semibold tracking-tight text-[#111814] sm:text-4xl">
                Bring Citraaha: to your space.
              </h2>
              <p className="mt-2 text-sm text-[#66706A]">
                GMR Airport retail · Tastings · Partnerships
              </p>
            </div>

            {submitted ? (
              <div className="mt-8 flex flex-col items-center py-6 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EAF5ED] text-[#15803D]">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-lg font-semibold text-[#111814]">Message sent</p>
                <p className="mt-1 text-sm text-[#66706A]">
                  We will reply to {form.email} shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setForm(INITIAL_FORM);
                    setSubmitted(false);
                  }}
                  className="mt-5 min-h-[42px] rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#111814] transition-colors hover:bg-[#EAECE9]"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="citraaha-name" className="sr-only">
                      Name
                    </label>
                    <input
                      id="citraaha-name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Your name"
                      aria-invalid={Boolean(errors.name)}
                      className="min-h-[46px] w-full rounded-2xl bg-white px-4 py-3 text-sm text-[#111814] placeholder:text-[#8E9892]"
                    />
                    {errors.name && (
                      <p className="mt-1 pl-2 text-xs text-[#B91C1C]" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="citraaha-email" className="sr-only">
                      Email
                    </label>
                    <input
                      id="citraaha-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, email: e.target.value }));
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="Email address"
                      aria-invalid={Boolean(errors.email)}
                      className="min-h-[46px] w-full rounded-2xl bg-white px-4 py-3 text-sm text-[#111814] placeholder:text-[#8E9892]"
                    />
                    {errors.email && (
                      <p className="mt-1 pl-2 text-xs text-[#B91C1C]" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="citraaha-message" className="sr-only">
                    Note
                  </label>
                  <textarea
                    id="citraaha-message"
                    rows={3}
                    value={form.message}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, message: e.target.value }));
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Terminal location, tasting, or proposal request"
                    aria-invalid={Boolean(errors.message)}
                    className="w-full rounded-2xl bg-white px-4 py-3 text-sm text-[#111814] placeholder:text-[#8E9892]"
                  />
                  {errors.message && (
                    <p className="mt-1 pl-2 text-xs text-[#B91C1C]" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex justify-center pt-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#111814] px-8 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#F5821F]"
                  >
                    Connect
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E7E9E6] bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <a href="#top" aria-label="Citraaha: Home" className="inline-flex items-center">
            <img
              src={BRAND_LOGO.src}
              alt={BRAND_LOGO.alt}
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain"
            />
          </a>

          <nav aria-label="Footer navigation" className="flex items-center gap-6 text-xs font-medium text-[#66706A]">
            <a href="#process" className="hover:text-[#111814]">Process</a>
            <a href="#menu" className="hover:text-[#111814]">Pours</a>
            <a href="#gmr-hygiene" className="hover:text-[#111814]">Kiosk</a>
            <a href="#contact" className="hover:text-[#111814]">Contact</a>
          </nav>

          <p className="text-xs text-[#66706A] tabular-nums">
            © {new Date().getFullYear()} Citraaha:
          </p>
        </div>
      </footer>
    </>
  );
}
