import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, QrCode, X } from 'lucide-react';
import { CAMPUS_NODES, type CampusNode } from '../data/campusFcap';
import type { AccessibilityMode } from '../hooks/useAccessibilityMode';

interface QrScannerModalProps {
  isOpen: boolean;
  mode: AccessibilityMode;
  onClose: () => void;
  onCheckInNode: (node: CampusNode) => void;
}

const QR_READER_ELEMENT_ID = 'dua-delfos-qr-reader';

const SIMULATED_QR_IDS = [
  'TOTEM_PORTARIA',
  'TOTEM_BLOCO_CENTRAL',
  'TOTEM_BLOCO_C',
  'DIRETORIA_C0',
  'TOTEM_SECRETARIA',
  'PROFESSORES_C3',
  'TOTEM_BIBLIOTECA',
  'LAB_INFO_A1',
  'PONTO_P3',
  'PONTO_XEROX',
];

export function QrScannerModal({
  isOpen,
  mode,
  onClose,
  onCheckInNode,
}: QrScannerModalProps) {
  const isBlind = mode === 'blind';
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanFeedback, setScanFeedback] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen]);

  const handleDecodedCode = (decodedText: string) => {
    const normalized = decodedText.trim().toUpperCase();
    const matchedNode = CAMPUS_NODES.find(
      (node) => node.qrCodeId?.toUpperCase() === normalized,
    );

    if (matchedNode) {
      onCheckInNode(matchedNode);
      onClose();
    } else {
      setScanFeedback(`Código "${decodedText}" não pertence a um totem cadastrado da FCAP.`);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    setCameraError(null);
    setScanFeedback(null);

    const startScanner = async () => {
      try {
        const scanner = new Html5Qrcode(QR_READER_ELEMENT_ID);
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            if (!cancelled) {
              handleDecodedCode(decodedText);
            }
          },
          () => {
            // Ignora frames sem QR detectado
          },
        );
      } catch {
        if (!cancelled) {
          setCameraError(
            'Câmera indisponível ou sem permissão neste dispositivo. Utilize os botões de "Simular Leitura de QR" abaixo.',
          );
        }
      }
    };

    const timer = window.setTimeout(() => {
      void startScanner();
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      const activeScanner = scannerRef.current;
      scannerRef.current = null;
      if (activeScanner) {
        activeScanner
          .stop()
          .then(() => activeScanner.clear())
          .catch(() => {
            try {
              activeScanner.clear();
            } catch {
              // Scanner não iniciado
            }
          });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const simulatedNodes = SIMULATED_QR_IDS.map((qrId) =>
    CAMPUS_NODES.find((node) => node.qrCodeId === qrId),
  ).filter((node): node is CampusNode => Boolean(node));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-5 shadow-2xl ${
          isBlind
            ? 'border-4 border-[#FFD700] bg-black text-white'
            : 'border border-slate-200 bg-white text-slate-900'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <QrCode
              className={`h-6 w-6 ${isBlind ? 'text-[#FFD700]' : 'text-blue-600'}`}
              aria-hidden="true"
            />
            <h2
              id="qr-modal-title"
              className={`text-lg font-extrabold ${isBlind ? 'text-[#FFD700]' : 'text-slate-900'}`}
            >
              Check-in via QR Code (Totem)
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar leitor de QR Code"
            className={
              isBlind
                ? 'inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg border-2 border-[#FFD700] bg-black text-[#FFD700] cursor-pointer'
                : 'inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer'
            }
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className={`mt-2 text-sm ${isBlind ? 'text-white' : 'text-slate-600'}`}>
          Aponte a câmera para o QR Code de um Totem do campus para atualizar sua localização atual
          automaticamente.
        </p>

        {/* Área do leitor da câmera */}
        <div
          className={`mt-4 overflow-hidden rounded-xl border-2 ${
            isBlind ? 'border-[#FFD700] bg-neutral-950' : 'border-slate-200 bg-slate-900'
          }`}
        >
          <div id={QR_READER_ELEMENT_ID} className="min-h-[200px] w-full" />
          {cameraError && (
            <div className="flex items-center gap-2 bg-amber-950/90 p-3 text-xs font-medium text-amber-200">
              <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{cameraError}</span>
            </div>
          )}
        </div>

        {scanFeedback && (
          <p role="alert" className="mt-3 rounded-lg bg-red-100 p-2.5 text-sm font-semibold text-red-900">
            {scanFeedback}
          </p>
        )}

        {/* Botões de simulação para testes em desktop sem câmera */}
        <div className="mt-5">
          <h3
            className={`text-xs font-extrabold uppercase tracking-wider ${
              isBlind ? 'text-[#FFD700]' : 'text-slate-500'
            }`}
          >
            Simular Leitura de QR (Testes sem câmera)
          </h3>

          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {simulatedNodes.map((node) => (
              <button
                key={node.id}
                type="button"
                onClick={() => handleDecodedCode(node.qrCodeId!)}
                className={
                  isBlind
                    ? 'min-h-[56px] rounded-xl border-2 border-[#FFD700] bg-black px-3 py-2 text-left text-sm font-bold text-[#FFD700] hover:bg-neutral-900 cursor-pointer'
                    : 'rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-sm font-semibold text-slate-800 hover:border-blue-400 hover:bg-blue-50 cursor-pointer'
                }
              >
                <div className="font-mono text-[11px] opacity-75">{node.qrCodeId}</div>
                <div className="leading-tight">{node.name}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
