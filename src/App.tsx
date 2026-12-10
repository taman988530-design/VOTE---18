import { useCallback, useEffect, useRef, useState } from 'react';
import type { PortalRoute, VoterRegistrationData } from './types/portal';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ServicesScreen } from './components/ServicesScreen';
import { GenerateVoterCardFlow } from './components/GenerateVoterCardFlow';
import { CastVoteFlow } from './components/CastVoteFlow';

function getInitialRoute(): PortalRoute {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'services';
    }
  }
  return 'welcome';
}

function getTricolorBackdropStyle(route: PortalRoute): string {
  switch (route) {
    case 'welcome':
      return 'linear-gradient(135deg, #D95E00 0%, #FF9933 24%, #FFFDF8 50%, #168A39 78%, #0A5420 100%)';
    case 'services':
      return 'linear-gradient(140deg, #E0680B 0%, #FF9933 20%, #F7FAFC 50%, #15803D 80%, #0C5725 100%)';
    case 'register':
      return 'linear-gradient(145deg, #0D5E26 0%, #15803D 24%, #F7FBF8 50%, #FF9933 78%, #C95100 100%)';
    case 'vote':
      return 'linear-gradient(135deg, #0B1F52 0%, #E0680B 30%, #FFFDF9 52%, #138808 82%, #0B1F52 100%)';
  }
}

export default function App() {
  const [routeHistory, setRouteHistory] = useState<PortalRoute[]>(() => [getInitialRoute()]);
  const [flowInstanceKey, setFlowInstanceKey] = useState(0);
  const [issuedVoterCard, setIssuedVoterCard] = useState<VoterRegistrationData | null>(null);

  const mainRef = useRef<HTMLElement | null>(null);
  const stepBackHandlerRef = useRef<(() => boolean) | null>(null);
  const registerStepBack = useCallback((fn: (() => boolean) | null) => {
    stepBackHandlerRef.current = fn;
  }, []);

  const currentRoute = routeHistory[routeHistory.length - 1];

  const navigateTo = useCallback((target: PortalRoute) => {
    setRouteHistory((prev) => {
      if (prev[prev.length - 1] === target) return prev;
      return [...prev, target];
    });
    if (target === 'register') {
      setIssuedVoterCard(null);
      setFlowInstanceKey((prev) => prev + 1);
    } else if (target === 'vote') {
      setFlowInstanceKey((prev) => prev + 1);
    }
  }, []);

  const handleGlobalBack = useCallback(() => {
    // First ask active flow if it can step backward internally
    if (stepBackHandlerRef.current && stepBackHandlerRef.current()) {
      return;
    }

    setRouteHistory((prev) => {
      if (prev.length > 1) {
        return prev.slice(0, -1);
      }
      if (prev[0] !== 'welcome') {
        return ['welcome'];
      }
      if (typeof window !== 'undefined' && window.history.length > 1) {
        window.history.back();
      }
      return prev;
    });
  }, []);

  // Global physical keyboard Back (ArrowLeft / Escape) & Scroll (ArrowDown / ArrowUp) support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase() ?? '';
      const isTextInput =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        Boolean(target?.isContentEditable);
      const isSelect = tag === 'SELECT';

      if (e.key === 'Escape' || (e.altKey && e.key === 'ArrowLeft')) {
        e.preventDefault();
        handleGlobalBack();
        return;
      }

      if (e.key === 'ArrowLeft' && !isTextInput) {
        e.preventDefault();
        handleGlobalBack();
        return;
      }

      if (e.key === 'ArrowDown' && !isSelect && !isTextInput) {
        e.preventDefault();
        const scroller = (document.scrollingElement || document.documentElement) as HTMLElement | null;
        const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
        const maxScroll = scroller
          ? Math.max(0, scroller.scrollHeight - window.innerHeight)
          : 0;

        if (maxScroll > 2 && scrollTop < maxScroll - 2) {
          window.scrollBy({ top: 180, behavior: 'smooth' });
          if (scroller && scroller !== document.documentElement) {
            scroller.scrollBy({ top: 180, behavior: 'smooth' });
          }
          return;
        }

        if (currentRoute === 'welcome') {
          const enterBtn = document.getElementById('welcome-enter-btn');
          if (enterBtn) {
            enterBtn.focus({ preventScroll: true });
            enterBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        } else if (maxScroll > 0) {
          window.scrollBy({ top: 180, behavior: 'smooth' });
        }
        return;
      }

      if (e.key === 'ArrowUp' && !isSelect && !isTextInput) {
        e.preventDefault();
        const scroller = (document.scrollingElement || document.documentElement) as HTMLElement | null;
        const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
        if (scrollTop > 2) {
          window.scrollBy({ top: -180, behavior: 'smooth' });
          if (scroller && scroller !== document.documentElement) {
            scroller.scrollBy({ top: -180, behavior: 'smooth' });
          }
        } else if (currentRoute === 'welcome') {
          const active = document.activeElement as HTMLElement | null;
          if (active && active.id === 'welcome-enter-btn') {
            mainRef.current?.focus({ preventScroll: true });
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [handleGlobalBack, currentRoute]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
  }, [currentRoute]);

  return (
    <div
      className="min-h-screen flex flex-col justify-between transition-colors duration-300"
      style={{ background: getTricolorBackdropStyle(currentRoute) }}
      data-portal-route={currentRoute}
    >
      <Header
        currentRoute={currentRoute}
        onNavigate={navigateTo}
      />

      <main ref={mainRef} tabIndex={-1} className="flex-1 flex flex-col justify-center py-2 outline-none">
        {currentRoute === 'welcome' && (
          <WelcomeScreen
            onEnterPortal={() => navigateTo('services')}
          />
        )}

        {currentRoute === 'services' && (
          <ServicesScreen
            onSelectRegister={() => navigateTo('register')}
            onBack={handleGlobalBack}
          />
        )}

        {currentRoute === 'register' && (
          <GenerateVoterCardFlow
            key={`reg-${flowInstanceKey}`}
            initialGeneratedCard={issuedVoterCard}
            onCardGenerated={(card) => setIssuedVoterCard(card)}
            onProceedToCastVote={() => navigateTo('vote')}
            onReturnHomePage={() => setRouteHistory(['welcome'])}
            onExitToPrevious={handleGlobalBack}
            registerBackHandler={registerStepBack}
          />
        )}

        {currentRoute === 'vote' && (
          <CastVoteFlow
            key={`vote-${flowInstanceKey}`}
            directToBallot={Boolean(issuedVoterCard)}
            voterData={issuedVoterCard}
            onReturnHome={() => setRouteHistory(['welcome'])}
            onExitToPrevious={handleGlobalBack}
            registerBackHandler={registerStepBack}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
