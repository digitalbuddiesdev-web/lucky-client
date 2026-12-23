import React, { useEffect, useRef, useState } from 'react';

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '544882539572-h9q21f1bdbshkvfaa9ilk8mo748b7t1s.apps.googleusercontent.com';

const GSI_SRC = 'https://accounts.google.com/gsi/client';

function loadGoogleScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve(window.google);
      return;
    }
    const existing = document.querySelector(`script[src="${GSI_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google));
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export function GoogleSignInButton({ onCredential, onError, disabled = false }) {
  const containerRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const [ready, setReady] = useState(false);

  onCredentialRef.current = onCredential;

  useEffect(() => {
    let active = true;
    loadGoogleScript()
      .then((google) => {
        if (!active || !google?.accounts?.id || !containerRef.current) return;
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            if (response?.credential) {
              onCredentialRef.current?.(response.credential);
            } else {
              onError?.('Google Sign-In was cancelled or failed.');
            }
          },
        });
        containerRef.current.innerHTML = '';
        const width = Math.min(360, containerRef.current.offsetWidth || 320);
        google.accounts.id.renderButton(containerRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          width,
          logo_alignment: 'left',
        });
        setReady(true);
      })
      .catch(() => {
        if (active) onError?.('Unable to load Google Sign-In right now.');
      });

    return () => {
      active = false;
    };
  }, [onError]);

  return (
    <div
      className={`w-full flex flex-col items-center ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
    >
      <div ref={containerRef} className="w-full flex justify-center min-h-[44px]" />
      {!ready && (
        <div className="w-full max-w-[360px] h-[44px] rounded-full bg-[#f5f5f7] border border-gray-200 animate-pulse -mt-[44px]" />
      )}
    </div>
  );
}
