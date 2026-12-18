import { useState } from 'react';
import emailjs from '@emailjs/browser';
import { CheckCircle2 } from 'lucide-react';
import Footer from '../components/Footer';
import MediaFrame from '../components/MediaFrame';
import SocialIcons from '../components/SocialIcons';
import { STUDIO_INFO } from '../data/portfolio';

const SESSION_TYPES = ['Portraits', 'Couples', 'Events', 'Other'];

function isConfigured(val) {
  return Boolean(val && !val.startsWith('your_'));
}

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    sessionType: 'Portraits',
    message: '',
  });
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState('');

  const web3FormsKey =
    import.meta.env.VITE_WEB3FORMS_KEY ||
    'c6c54997-44de-41a5-accf-b4b19b1c5f1e';
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  const openMailClientFallback = () => {
    const subject = encodeURIComponent(
      `[AR3K Studio] ${form.sessionType} Inquiry from ${form.name || 'Visitor'}`
    );
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nCategory: ${form.sessionType}\n\n${form.message}`
    );
    window.location.href = `mailto:${STUDIO_INFO.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setFeedback('');

    // 1. Web3Forms (1-key setup, reliable JSON API)
    if (isConfigured(web3FormsKey)) {
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: web3FormsKey,
            subject: `[AR3K Studio] ${form.sessionType} inquiry from ${form.name}`,
            from_name: form.name,
            name: form.name,
            email: form.email,
            category: form.sessionType,
            message: form.message,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.success) {
          setStatus('sent');
          setFeedback(`Delivered to ${STUDIO_INFO.email}.`);
          return;
        }
        setStatus('error');
        setFeedback(data?.message || 'Could not send via Web3Forms.');
        return;
      } catch {
        setStatus('error');
        setFeedback('Network error sending via Web3Forms.');
        return;
      }
    }

    // 2. EmailJS (when VITE_EMAILJS_* keys are set)
    if (
      isConfigured(serviceId) &&
      isConfigured(templateId) &&
      isConfigured(publicKey)
    ) {
      try {
        await emailjs.send(
          serviceId,
          templateId,
          {
            from_name: form.name,
            from_email: form.email,
            reply_to: form.email,
            session_type: form.sessionType,
            message: form.message,
            to_email: STUDIO_INFO.email,
          },
          { publicKey }
        );
        setStatus('sent');
        setFeedback(`Delivered to ${STUDIO_INFO.email}.`);
        return;
      } catch (err) {
        setStatus('error');
        setFeedback(err?.text || 'Could not send message via EmailJS.');
        return;
      }
    }

    // 3. Fallback when no key is configured yet
    openMailClientFallback();
    setStatus('idle');
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-transparent text-[#DFCEBC] overflow-x-hidden">
      <main className="relative z-10 pt-24 md:pt-28 pb-8 px-6 md:px-12 lg:px-16 flex-1 flex items-center">
        <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end">
          {/* Left Editorial Column: Heading, Raw Photo Collage, Socials & Direct Email */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-7">
            <h1 className="font-editorial text-4xl md:text-5xl leading-[1.04] tracking-[-0.01em] text-[#F5ECE2]">
              Say hello, <span className="italic text-[#FFBC48]">book a frame.</span>
            </h1>

            {/* Desk-style 4-photo collage with crisp sharp edges */}
            <div className="grid grid-cols-12 grid-rows-2 gap-2.5 w-full h-[230px] sm:h-[265px] lg:h-[285px]">
              <MediaFrame
                src="/images/Potraits/IMG_4247.JPG"
                alt="AR3K Studio portrait"
                className="col-span-5 row-span-2 w-full h-full border border-white/10"
                imgClassName="w-full h-full object-cover object-[50%_20%] transition-transform duration-700 hover:scale-105"
              />
              <MediaFrame
                src="/images/Events/IMG_0111.JPG"
                alt="AR3K Studio event coverage"
                className="col-span-4 row-span-1 w-full h-full border border-white/10"
                imgClassName="w-full h-full object-cover object-[50%_20%] transition-transform duration-700 hover:scale-105"
              />
              <MediaFrame
                src="/images/Events/IMG_1556.JPG"
                alt="AR3K Studio live event"
                className="col-span-3 row-span-1 w-full h-full border border-white/10"
                imgClassName="w-full h-full object-cover object-[50%_20%] transition-transform duration-700 hover:scale-105"
              />
              <MediaFrame
                src="/images/Couples/IMG_3393.JPG"
                alt="AR3K Studio couples"
                className="col-span-7 row-span-1 w-full h-full border border-white/10"
                imgClassName="w-full h-full object-cover object-[50%_20%] transition-transform duration-700 hover:scale-105"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <a
                href={`mailto:${STUDIO_INFO.email}`}
                className="nav-bouncy text-base md:text-lg font-medium tracking-[-0.02em] text-[#F5ECE2] hover:text-[#FFBC48] underline underline-offset-4 decoration-[#4A3828] hover:decoration-[#FFBC48]"
              >
                {STUDIO_INFO.email}
              </a>

              <SocialIcons
                size={19}
                className="flex items-center gap-5"
                itemClassName="nav-bouncy text-[#DFCEBC] hover:text-[#FFBC48]"
              />
            </div>
          </div>

          {/* Right Open Editorial Booking Form */}
          <div className="lg:col-span-7">
            {status === 'sent' ? (
              <div className="border-t border-b border-white/15 py-10 space-y-4">
                <CheckCircle2 size={24} className="text-[#FFBC48]" />
                <h2 className="font-editorial italic text-3xl text-[#F5ECE2]">
                  Note received.
                </h2>
                <p className="text-sm text-[#B5A08B]">{feedback}</p>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ name: '', email: '', sessionType: 'Portraits', message: '' });
                    setStatus('idle');
                    setFeedback('');
                  }}
                  className="mt-2 bg-[#FFBC48] text-[#1D150D] font-semibold text-xs px-6 py-3 hover:opacity-90 focus:outline-none transition-opacity"
                >
                  Write another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-7">
                {/* Understated text-tab category selector */}
                <div className="flex flex-wrap items-center gap-6 border-b border-white/25 pb-4">
                  {SESSION_TYPES.map((type) => {
                    const active = form.sessionType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setForm({ ...form, sessionType: type })}
                        className={`text-xs uppercase tracking-[0.12em] focus:outline-none transition-colors ${
                          active
                            ? 'text-[#FFBC48] font-semibold underline underline-offset-8'
                            : 'text-white/85 hover:text-white'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-white mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full bg-transparent border-b border-white/30 focus:border-[#FFBC48] outline-none py-3 text-sm text-white placeholder:text-white/60 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-white mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full bg-transparent border-b border-white/30 focus:border-[#FFBC48] outline-none py-3 text-sm text-white placeholder:text-white/60 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-white mb-1">
                    Project details
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Date, location in Dhaka or beyond, and what you want to capture..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full bg-transparent border-b border-white/30 focus:border-[#FFBC48] outline-none py-3 text-sm text-white placeholder:text-white/60 resize-none transition-colors"
                  />
                </div>

                {status === 'error' && (
                  <div className="border-l-2 border-[#FFBC48] pl-4 py-1 text-xs space-y-2">
                    <p className="text-[#F5ECE2] leading-relaxed">{feedback}</p>
                    <button
                      type="button"
                      onClick={openMailClientFallback}
                      className="text-[#FFBC48] font-medium underline underline-offset-4 focus:outline-none"
                    >
                      Open mail app to send to {STUDIO_INFO.email} →
                    </button>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="bg-[#FFBC48] text-[#1D150D] font-semibold text-xs uppercase tracking-[0.12em] px-8 py-4 hover:opacity-90 disabled:opacity-60 focus:outline-none transition-opacity"
                  >
                    {status === 'sending' ? 'Sending...' : 'Send message'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
