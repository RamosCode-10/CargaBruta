import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

export const BACK_EVENT = 'cargabruta:back';

const TAB_ROOTS = ['/create-workout', '/progress', '/profile'];

export default function BackButtonHandler() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pathRef = useRef(pathname);
  const navRef = useRef(navigate);

  useEffect(() => {
    pathRef.current = pathname;
    navRef.current = navigate;
  });

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let cancelled = false;
    let handle: { remove: () => Promise<void> } | undefined;

    CapApp.addListener('backButton', () => {
      const path = pathRef.current;
      const go = navRef.current;

      if (path === '/workout') {
        window.dispatchEvent(new Event(BACK_EVENT));
      } else if (path === '/') {
        CapApp.exitApp();
      } else if (path === '/workout-summary' || TAB_ROOTS.includes(path)) {
        go('/', { replace: true });
      } else if (window.history.state?.idx > 0) {
        go(-1);
      } else {
        go('/', { replace: true });
      }
    }).then((h) => {
      if (cancelled) h.remove();
      else handle = h;
    });

    return () => {
      cancelled = true;
      handle?.remove();
    };
  }, []);

  return null;
}
