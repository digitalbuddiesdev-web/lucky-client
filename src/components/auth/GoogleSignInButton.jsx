import React, { useEffect, useRef, useState } from 'react';

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '544882539572-h9q21f1bdbshkvfaa9ilk8mo748b7t1s.apps.googleusercontent.com';

const GSI_SRC = 'https://accounts.google.com/gsi/client';

let gsiScriptPromise = null;

function loadGoogleScript() {
  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google);
  }
  if (gsiScriptPromise) {
    return gsiScriptPromise;
  }

  gsiScriptPromise = new Promise((resolve, reject) => {
    const finish = () => {
      if (window.google?.accounts?.id) {
        resolve(window.google);
      } else {
        gsiScriptPromise = null;
        reject(new Error('Google Sign-In SDK loaded without accounts.id'));
      }
    };

    const fail = (err) => {
      gsiScriptPromise = null;
      reject(err || new Error('Failed to load Google Sign-In script'));
    };

    const existing = document.querySelector(`script[src="${GSI_SRC}"]`);
    if (existing) {
      if (window.google?.accounts?.id) {
        resolve(window.google);
        return;
      }
      existing.addEventListener('load', finish, { once: true });
      existing.addEventListener('error', fail, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', finish, { once: true });
    script.addEventListener('error', fail, { once: true });
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

export function GoogleSignInButton({ onCredential, onError, disabled = false }) {
  const containerRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const onErrorRef = useRef(onError);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'

  onCredentialRef.current = onCredential;
  onErrorRef.current = onError;

  useEffect(() => {
    let active = true;

    loadGoogleScript()
      .then((google) => {
        if (!active || !google?.accounts?.id || !containerRef.current) return;

        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          ux_mode: 'popup',
          context: 'signin',
          itp_support: true,
          callback: (response) => {
            if (response?.credential) {
              onCredentialRef.current?.(response.credential);
            } else {
              onErrorRef.current?.('Google Sign-In was cancelled or failed.');
            }
          },
        });

        containerRef.current.innerHTML = '';
        const rawWidth = containerRef.current.offsetWidth || 320;
        const width = Math.round(Math.min(360, Math.max(220, rawWidth)));

        google.accounts.id.renderButton(containerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          width,
          logo_alignment: 'left',
        });

        setStatus('ready');
      })
      .catch(() => {
        if (!active) return;
        setStatus('error');
        onErrorRef.current?.('Unable to load Google Sign-In right now. Please try email login.');
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div
      className={`w-full flex flex-col items-center ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
    >
      <div ref={containerRef} className="w-full flex justify-center min-h-[44px]" />
      {status === 'loading' && (
        <div className="w-full max-w-[360px] h-[44px] rounded-full bg-[#f5f5f7] border border-gray-200 animate-pulse -mt-[44px]" />
      )}
      {status === 'error' && (
        <p className="mt-2 text-center text-xs text-gray-500">
          Google Sign-In could not load (check internet or ad-blocker). You can sign in with email below.
        </p>
      )}
    </div>
  );
}
