import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Accessibility, Compass } from 'lucide-react';
import { DemoSimulatorBar } from './components/DemoSimulatorBar';
import { MapView } from './components/MapView';
import { ModeSelector } from './components/ModeSelector';
import { NavigationPanel } from './components/NavigationPanel';
import { QrScannerModal } from './components/QrScannerModal';
import { RouteControls } from './components/RouteControls';
import {
  CAMPUS_NODES,
  FLOOR_LABELS,
  type CampusNode,
  type FloorLevel,
} from './data/campusFcap';
import { useAccessibilityMode } from './hooks/useAccessibilityMode';
import { useSpeech } from './hooks/useSpeech';
import {
  findAccessibleRoute,
  findNearestCampusNode,
  type ComputedRoute,
  type RouteStep,
} from './utils/dijkstra';

function formatStepAnnouncement(step: RouteStep, route: ComputedRoute): string {
  const locationContext = `${step.node.block}, ${FLOOR_LABELS[step.node.floor]}`;
  const base = `Passo ${step.stepIndex + 1} de ${route.steps.length}, ${locationContext}. ${step.instruction}`;
  if (step.isBarrier && step.barrierAlert) {
    return `${base} ${step.barrierAlert}`;
  }
  return base;
}

export function App() {
  const {
    mode,
    setMode,
    avoidBarriers,
    setAvoidBarriers,
    blindTextOnly,
    setBlindTextOnly,
    triggerBarrierVibration,
  } = useAccessibilityMode();

  const { speak, stop, repeat } = useSpeech();

  const [originId, setOriginId] = useState<string>('portaria');
  const [destinationId, setDestinationId] = useState<string>('biblioteca');
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [activeFloor, setActiveFloor] = useState<FloorLevel>(0);
  const [isQrModalOpen, setIsQrModalOpen] = useState<boolean>(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  const route = useMemo(
    () => findAccessibleRoute(originId, destinationId, avoidBarriers),
    [originId, destinationId, avoidBarriers],
  );

  // Garante que o índice nunca ultrapasse a rota atual
  const safeStepIndex = route
    ? Math.min(Math.max(currentStepIndex, 0), route.steps.length - 1)
    : 0;

  const currentStep = route?.steps[safeStepIndex] ?? null;
  const currentNodeId = currentStep?.node.id ?? originId;

  // Sincroniza o pavimento exibido no mapa com o passo atual da navegação
  useEffect(() => {
    if (currentStep) {
      setActiveFloor(currentStep.node.floor);
    }
  }, [currentStep]);

  const isFirstRenderRef = useRef(true);
  const prevRouteKeyRef = useRef<string>('');

  const routeKey = `${originId}->${destinationId}:${avoidBarriers}`;

  // Reinicia passo e anuncia nova rota quando origem, destino ou filtro muda
  useEffect(() => {
    if (prevRouteKeyRef.current !== routeKey) {
      prevRouteKeyRef.current = routeKey;
      setCurrentStepIndex(0);

      if (!isFirstRenderRef.current && route) {
        const firstStep = route.steps[0];
        const summary = route.hasInaccessibleSegments
          ? `Rota calculada com ${route.totalDistanceMeters} metros e ${route.barrierNodes.length} barreira física no trajeto.`
          : `Rota acessível calculada com ${route.totalDistanceMeters} metros, sem barreiras físicas.`;
        const msg = firstStep ? `${summary} ${formatStepAnnouncement(firstStep, route)}` : summary;
        setLiveAnnouncement(msg);
        if (mode === 'blind') {
          speak(msg);
        }
      }
    }
    isFirstRenderRef.current = false;
  }, [routeKey, route, mode, speak]);

  // Interrompe fala ao sair do modo cego; anuncia instrução atual ao entrar no modo cego
  const prevModeRef = useRef(mode);
  useEffect(() => {
    if (prevModeRef.current !== mode) {
      prevModeRef.current = mode;
      if (mode === 'blind' && route && currentStep) {
        const msg = `Modo Cego ativado. ${formatStepAnnouncement(currentStep, route)}`;
        setLiveAnnouncement(msg);
        speak(msg);
      } else {
        stop();
      }
    }
  }, [mode, route, currentStep, speak, stop]);

  const activateStep = useCallback(
    (nextIndex: number) => {
      if (!route) return;
      const clamped = Math.min(Math.max(nextIndex, 0), route.steps.length - 1);
      setCurrentStepIndex(clamped);

      const targetStep = route.steps[clamped];
      if (!targetStep) return;

      const announcement = formatStepAnnouncement(targetStep, route);
      setLiveAnnouncement(announcement);

      if (mode === 'blind') {
        speak(announcement);
      }

      if (mode === 'deaf' && targetStep.isBarrier) {
        triggerBarrierVibration();
      }
    },
    [route, mode, speak, triggerBarrierVibration],
  );

  const handleNextStep = useCallback(() => {
    activateStep(safeStepIndex + 1);
  }, [activateStep, safeStepIndex]);

  const handlePrevStep = useCallback(() => {
    activateStep(safeStepIndex - 1);
  }, [activateStep, safeStepIndex]);

  const handleResetSimulation = useCallback(() => {
    activateStep(0);
  }, [activateStep]);

  const handleSwapEndpoints = useCallback(() => {
    setOriginId(destinationId);
    setDestinationId(originId);
  }, [originId, destinationId]);

  const handleReadBarrierAlerts = useCallback(() => {
    if (!route) return;
    if (route.barrierNodes.length === 0) {
      const msg = 'Nenhuma barreira física P1 a P6 identificada nesta rota acessível.';
      setLiveAnnouncement(msg);
      speak(msg);
      return;
    }

    const alertsText = route.barrierNodes
      .map((node) => node.barrierAlert ?? `${node.name}`)
      .join(' ');
    const msg = `Existem ${route.barrierNodes.length} alertas de barreira na rota atual: ${alertsText}`;
    setLiveAnnouncement(msg);
    speak(msg);
  }, [route, speak]);

  const handleRepeatSpeech = useCallback(() => {
    if (route && currentStep) {
      const msg = formatStepAnnouncement(currentStep, route);
      setLiveAnnouncement(msg);
      speak(msg);
    } else {
      repeat();
    }
  }, [route, currentStep, speak, repeat]);

  const handleQrCheckIn = useCallback(
    (node: CampusNode) => {
      setOriginId(node.id);
      setCurrentStepIndex(0);
      const msg = `Check-in via QR Code realizado: sua localização atual foi definida para ${node.name}.`;
      setGpsStatus(msg);
      setLiveAnnouncement(msg);

      if (mode === 'blind') {
        speak(msg);
      } else if (mode === 'deaf' && node.type === 'barrier') {
        triggerBarrierVibration();
      }
    },
    [mode, speak, triggerBarrierVibration],
  );

  const handleUseGps = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      const msg = 'Geolocalização não suportada neste navegador. Use o QR Code ou selecione a origem manualmente.';
      setGpsStatus(msg);
      setLiveAnnouncement(msg);
      if (mode === 'blind') speak(msg);
      return;
    }

    setGpsStatus('Obtendo localização GPS...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nearest = findNearestCampusNode(
          position.coords.latitude,
          position.coords.longitude,
        );
        if (!nearest) return;

        setOriginId(nearest.node.id);
        setCurrentStepIndex(0);
        const msg = `GPS atualizado: ponto mais próximo é ${nearest.node.name} (cerca de ${nearest.distanceMeters} m).`;
        setGpsStatus(msg);
        setLiveAnnouncement(msg);
        if (mode === 'blind') speak(msg);
      },
      () => {
        const msg =
          'Não foi possível obter o GPS (permissão negada ou sinal fraco). Use o Check-in via QR Code ou o Simulador.';
        setGpsStatus(msg);
        setLiveAnnouncement(msg);
        if (mode === 'blind') speak(msg);
      },
      { enableHighAccuracy: true, timeout: 6000 },
    );
  }, [mode, speak]);

  const isBlind = mode === 'blind';
  const isDeaf = mode === 'deaf';
  const showMap = !(isBlind && blindTextOnly);

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isBlind ? 'mode-blind bg-black text-white' : 'bg-slate-100 text-slate-900'
      }`}
    >
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[1200] focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:font-bold focus:text-white"
      >
        Pular para o conteúdo principal
      </a>

      <header
        className={
          isBlind
            ? 'border-b-4 border-[#FFD700] bg-black px-4 py-4'
            : 'border-b border-slate-200 bg-white px-4 py-4 shadow-sm'
        }
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                  isBlind ? 'border-2 border-[#FFD700] bg-[#FFD700] text-black' : 'bg-slate-900 text-amber-400'
                }`}
              >
                <Compass className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h1
                  className={`text-xl font-black tracking-tight sm:text-2xl ${
                    isBlind ? 'text-[#FFD700]' : 'text-slate-900'
                  }`}
                >
                  DUA Delfos — FCAP UPE
                </h1>
                <p className={`text-xs sm:text-sm ${isBlind ? 'text-white' : 'text-slate-600'}`}>
                  Av. Sport Clube do Recife, 252 - Madalena, Recife - PE • Barreiras P1–P6 mapeadas
                </p>
              </div>
            </div>

            <div
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
                isBlind
                  ? 'border-2 border-[#FFD700] bg-black text-[#FFD700]'
                  : 'bg-blue-50 text-blue-800 border border-blue-200'
              }`}
            >
              <Accessibility className="h-4 w-4" aria-hidden="true" />
              <span>PWA Offline-Ready • Custo Zero</span>
            </div>
          </div>

          <ModeSelector mode={mode} onSelectMode={setMode} />
        </div>
      </header>

      <main
        id="conteudo-principal"
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-4 pb-8"
      >
        <RouteControls
          nodes={CAMPUS_NODES}
          originId={originId}
          destinationId={destinationId}
          avoidBarriers={avoidBarriers}
          mode={mode}
          blindTextOnly={blindTextOnly}
          gpsStatus={gpsStatus}
          onChangeOrigin={setOriginId}
          onChangeDestination={setDestinationId}
          onSwapEndpoints={handleSwapEndpoints}
          onToggleAvoidBarriers={setAvoidBarriers}
          onOpenQrModal={() => setIsQrModalOpen(true)}
          onUseGps={handleUseGps}
          onToggleBlindTextOnly={() => setBlindTextOnly(!blindTextOnly)}
        />

        {/* Layout adaptado ao modo ativo */}
        {isDeaf ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <NavigationPanel
                route={route}
                currentStepIndex={safeStepIndex}
                mode={mode}
                liveAnnouncement={liveAnnouncement}
                onSelectStep={activateStep}
                onNextStep={handleNextStep}
                onRepeatSpeech={handleRepeatSpeech}
                onReadBarrierAlerts={handleReadBarrierAlerts}
              />
            </div>
            {showMap && (
              <div className="lg:col-span-6">
                <MapView
                  route={route}
                  currentNodeId={currentNodeId}
                  activeFloor={activeFloor}
                  onSelectFloor={setActiveFloor}
                  onSelectNodeAsOrigin={setOriginId}
                  onSelectNodeAsDestination={setDestinationId}
                />
              </div>
            )}
          </div>
        ) : isBlind ? (
          <div className="grid grid-cols-1 gap-4">
            <NavigationPanel
              route={route}
              currentStepIndex={safeStepIndex}
              mode={mode}
              liveAnnouncement={liveAnnouncement}
              onSelectStep={activateStep}
              onNextStep={handleNextStep}
              onRepeatSpeech={handleRepeatSpeech}
              onReadBarrierAlerts={handleReadBarrierAlerts}
            />
            {showMap && (
              <MapView
                route={route}
                currentNodeId={currentNodeId}
                activeFloor={activeFloor}
                onSelectFloor={setActiveFloor}
                onSelectNodeAsOrigin={setOriginId}
                onSelectNodeAsDestination={setDestinationId}
              />
            )}
          </div>
        ) : (
          /* Modo Padrão: Mapa ocupa a maior parte da tela */
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
            {showMap && (
              <div className="lg:col-span-7">
                <MapView
                  route={route}
                  currentNodeId={currentNodeId}
                  activeFloor={activeFloor}
                  onSelectFloor={setActiveFloor}
                  onSelectNodeAsOrigin={setOriginId}
                  onSelectNodeAsDestination={setDestinationId}
                />
              </div>
            )}
            <div className="lg:col-span-5">
              <NavigationPanel
                route={route}
                currentStepIndex={safeStepIndex}
                mode={mode}
                liveAnnouncement={liveAnnouncement}
                onSelectStep={activateStep}
                onNextStep={handleNextStep}
                onRepeatSpeech={handleRepeatSpeech}
                onReadBarrierAlerts={handleReadBarrierAlerts}
              />
            </div>
          </div>
        )}
      </main>

      <DemoSimulatorBar
        route={route}
        currentStepIndex={safeStepIndex}
        mode={mode}
        onPrevStep={handlePrevStep}
        onNextStep={handleNextStep}
        onReset={handleResetSimulation}
      />

      <QrScannerModal
        isOpen={isQrModalOpen}
        mode={mode}
        onClose={() => setIsQrModalOpen(false)}
        onCheckInNode={handleQrCheckIn}
      />
    </div>
  );
}

export default App;
