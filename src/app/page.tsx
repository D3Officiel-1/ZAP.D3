'use client';

import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';

export default function EntryPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const isRedirecting = useRef(false);

  useEffect(() => {
    // Initialisation du Splash Screen à partir du JS du dossier d3-splash
    const runSplash = () => {
      // @ts-ignore - On injecte la logique JS fournie dans le dossier d3-splash
      (function() {
        if (window.D3Splash) return;
        const root = document.getElementById('d3-splash');
        if (!root) return;

        function R(a, b) { return a + Math.random() * (b - a); }
        function u(n) { return 'calc(var(--u) * ' + n + ')'; }

        // Markup
        root.innerHTML = '<div class="d3s-camera" aria-hidden="true"><div class="d3s-orbit"><div class="d3s-sway"><div class="d3s-floor"></div><div class="d3s-pool"></div><div class="d3s-rays"></div><div class="d3s-glow"></div><div class="d3s-dust"></div><div class="d3s-stack"></div><div class="d3s-ring"></div><div class="d3s-ring"></div><div class="d3s-beam"></div><div class="d3s-mono"><div class="d3s-float"><div class="d3s-extrude"></div></div></div><div class="d3s-sparks"></div></div></div></div>';

        // Populate
        const stack = root.querySelector('.d3s-stack');
        for (let i = 0; i < 9; i++) {
          const d = document.createElement('div'); d.className = 'd3s-drop';
          d.style.cssText = '--y:' + u(46 - i * 3) + ';--x:' + u(R(-36, 36).toFixed(1)) + ';--z:' + u(R(-34, 34).toFixed(1)) + ';--rx:' + Math.round(R(540, 1080)) + 'deg;--ry:' + Math.round(R(-360, 360)) + 'deg;--sp:' + Math.round(R(-40, 40)) + 'deg;--dl:' + (0.3 + i * 0.14).toFixed(2) + 's';
          let s = '';
          for (let k = 0; k < 8; k++) {
            const cls = k === 7 ? 'd3s-slice d3s-face' : (k === 0 ? 'd3s-slice d3s-back' : 'd3s-slice d3s-rim' + (k % 2));
            s += '<i class="' + cls + '" style="transform:translateZ(' + u(((k - 3.5) * 0.4).toFixed(2)) + ')">' + (k === 7 ? 'D' : '') + '</i>';
          }
          d.innerHTML = '<div class="d3s-tumble"><div class="d3s-coin">' + s + '</div></div>';
          stack?.appendChild(d);
        }

        let h = '';
        for (let j = 0; j < 16; j++) {
          const t = j / 15;
          const c = 'rgb(' + Math.round(6 + 10 * t) + ',' + Math.round(44 + 66 * t) + ',' + Math.round(34 + 50 * t) + ')';
          h += '<span class="d3s-lyr" style="--c:' + c + ';transform:translateZ(' + u(-4 + j * 0.5) + ')">D3</span>';
        }
        h += '<span class="d3s-lyr d3s-front" style="transform:translateZ(' + u(4) + ')">D3</span>';
        const extrude = root.querySelector('.d3s-extrude');
        if (extrude) extrude.innerHTML = h;

        let sh = '';
        for (let m = 0; m < 30; m++) {
          const a = R(0, Math.PI * 2), r = R(16, 58);
          sh += '<i class="d3s-spark" style="--s:' + u(R(.7, 1.5).toFixed(2)) + ';--c:' + (m % 3 ? '#f2b134' : '#22b88a') + ';--tx:' + u((Math.cos(a) * r).toFixed(1)) + ';--tz:' + u((Math.sin(a) * r).toFixed(1)) + ';--ty:' + u((-R(10, 48)).toFixed(1)) + ';--dl:' + (2.15 + R(0, .3)).toFixed(2) + 's"></i>';
        }
        const sparks = root.querySelector('.d3s-sparks');
        if (sparks) sparks.innerHTML = sh;

        let dh = '';
        for (let q = 0; q < 34; q++) {
          const dur = R(7, 13);
          dh += '<i class="d3s-mote" style="--s:' + u(R(.5, 1.2).toFixed(2)) + ';--c:' + (q % 4 ? '#f2b134' : '#22b88a') + ';--x:' + u(R(-62, 62).toFixed(1)) + ';--z:' + u(R(-45, 40).toFixed(1)) + ';--o:' + R(.3, .75).toFixed(2) + ';--dur:' + dur.toFixed(1) + 's;--dl:-' + R(0, dur).toFixed(1) + 's"></i>';
        }
        const dust = root.querySelector('.d3s-dust');
        if (dust) dust.innerHTML = dh;

        root.classList.add('d3s-play');

        // Gestion automatique de la sortie
        setTimeout(() => {
          root.classList.add('d3s-exit');
          document.dispatchEvent(new CustomEvent('d3splash:hide'));
          setTimeout(() => {
            document.dispatchEvent(new CustomEvent('d3splash:done'));
          }, 1500);
        }, 4400);
      })();
    };

    runSplash();

    const onDone = () => {
      if (isRedirecting.current) return;
      isRedirecting.current = true;
      if (!loading) {
        router.replace(user ? '/home' : '/welcome');
      }
    };

    document.addEventListener('d3splash:done', onDone);
    return () => document.removeEventListener('d3splash:done', onDone);
  }, [loading, user, router]);

  return (
    <div className="fixed inset-0 z-[2000] bg-white">
      <div id="d3-splash" className="d3s" data-once="false"></div>
    </div>
  );
}
