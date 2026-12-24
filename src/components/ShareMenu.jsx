import { useEffect, useRef, useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

function MessengerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.03 2 11c0 2.83 1.44 5.36 3.7 7.01V22l3.43-1.88c.92.25 1.88.38 2.87.38 5.52 0 10-4.03 10-9s-4.48-9.5-10-9.5z" />
      <path d="M7.5 13.5l3.2-3.5 2.4 2.2 3.4-2.2-3.2 3.5-2.4-2.2-3.4 2.2z" />
    </svg>
  );
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function ShareMenu({
  url,
  title = 'AR3K Studio',
  onFeedback,
  buttonClassName = '',
  iconSize = 16,
  strokeWidth = 1.6,
  ariaLabel = 'Share',
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef(null);

  const getShareUrl = () =>
    url || (typeof window !== 'undefined' ? window.location.href : '');

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey, true);
    };
  }, [open]);

  const handleCopy = async () => {
    const shareUrl = getShareUrl();
    const ok = await copyText(shareUrl);
    setCopied(ok);
    onFeedback?.(ok ? 'Link copied' : 'Could not copy link');
    setTimeout(() => {
      setCopied(false);
      setOpen(false);
    }, 650);
  };

  const handleInstagram = async () => {
    const shareUrl = getShareUrl();
    const isMobile =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    // On mobile, Web Share API opens the real native sheet with Instagram Direct / Stories
    if (isMobile && typeof navigator.share === 'function') {
      setOpen(false);
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
        // Fall through to clipboard + inbox fallback if share sheet fails
      }
    }

    // Instagram has no web URL that pre-fills a DM, so copy the link and open DMs
    await copyText(shareUrl);
    onFeedback?.('Link copied! Pick a chat on Instagram & paste it');
    window.open('https://www.instagram.com/direct/inbox/', '_blank', 'noopener,noreferrer');
    setOpen(false);
  };

  const handleWhatsApp = () => {
    const shareUrl = getShareUrl();
    const message = `${title}\n${shareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
    setOpen(false);
  };

  const handleMessenger = async () => {
    const shareUrl = getShareUrl();
    await copyText(shareUrl);
    const isMobile =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isMobile) {
      onFeedback?.('Opening Messenger...');
      window.location.href = `fb-messenger://share/?link=${encodeURIComponent(shareUrl)}`;
    } else {
      onFeedback?.('Link copied — paste in Messenger');
      window.open('https://www.messenger.com/', '_blank', 'noopener,noreferrer');
    }
    setOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className="relative inline-flex"
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`${buttonClassName} ${open ? 'text-[#FFBC48]' : ''}`}
      >
        <Share2 size={iconSize} strokeWidth={strokeWidth} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Share options"
          className="absolute right-0 top-full mt-2 z-[120] w-52 rounded-2xl border border-white/15 bg-[#1D150D]/95 backdrop-blur-xl shadow-[0_18px_42px_rgba(0,0,0,0.55)] p-1.5 text-left animate-[fadeIn_140ms_ease-out]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleCopy}
            className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-[#F5ECE2] hover:bg-white/10 hover:text-[#FFBC48] transition-colors"
          >
            {copied ? (
              <Check size={16} strokeWidth={1.9} className="text-[#FFBC48]" />
            ) : (
              <Link2 size={16} strokeWidth={1.7} />
            )}
            <span>{copied ? 'Link copied!' : 'Copy link'}</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleInstagram}
            className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-[#F5ECE2] hover:bg-white/10 hover:text-[#FFBC48] transition-colors"
          >
            <InstagramIcon />
            <span>Send to Instagram</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleWhatsApp}
            className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-[#F5ECE2] hover:bg-white/10 hover:text-[#FFBC48] transition-colors"
          >
            <WhatsAppIcon />
            <span>Send to WhatsApp</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleMessenger}
            className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-[#F5ECE2] hover:bg-white/10 hover:text-[#FFBC48] transition-colors"
          >
            <MessengerIcon />
            <span>Send to Messenger</span>
          </button>
        </div>
      )}
    </div>
  );
}
