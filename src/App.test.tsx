// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import fs from 'node:fs';
import path from 'node:path';
import App from './App';
import { AccessibilityProvider } from './hooks/useAccessibilityMode';

vi.mock('./components/MapView', () => ({
  MapView: ({
    currentNodeId,
    activeFloor,
    route,
  }: {
    currentNodeId: string;
    activeFloor: number;
    route: { hasInaccessibleSegments?: boolean } | null;
  }) => (
    <div
      data-testid="campus-map"
      data-current-node={currentNodeId}
      data-active-floor={String(activeFloor)}
      data-has-barriers={String(Boolean(route?.hasInaccessibleSegments))}
    />
  ),
}));

vi.mock('html5-qrcode', () => ({
  Html5Qrcode: vi.fn().mockImplementation(() => ({
    start: vi.fn().mockRejectedValue(new Error('No camera in test environment')),
    stop: vi.fn().mockResolvedValue(undefined),
    clear: vi.fn(),
  })),
}));

describe('DUA Delfos — Fluxo completo de Acessibilidade e Navegação', () => {
  const speakMock = vi.fn();
  const cancelMock = vi.fn();
  const vibrateMock = vi.fn().mockReturnValue(true);

  beforeEach(() => {
    localStorage.clear();
    speakMock.mockReset();
    cancelMock.mockReset();
    vibrateMock.mockReset();

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
        getVoices: () => [{ lang: 'pt-BR', name: 'Português Brasil' }],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
    });

    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class MockUtterance {
        text: string;
        lang = '';
        rate = 1;
        pitch = 1;
        voice: unknown = null;
        onstart: (() => void) | null = null;
        onend: (() => void) | null = null;
        onerror: (() => void) | null = null;
        constructor(text: string) {
          this.text = text;
        }
      },
    });

    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      value: vibrateMock,
    });
  });

  afterEach(() => {
    cleanup();
  });

  function renderApp() {
    return render(
      <AccessibilityProvider>
        <App />
      </AccessibilityProvider>,
    );
  }

  it('inicia no Modo Padrão com rota acessível sem barreiras e permite alternar filtro de barreiras', () => {
    renderApp();

    const map = screen.getByTestId('campus-map');
    expect(map).toHaveAttribute('data-current-node', 'portaria');
    expect(map).toHaveAttribute('data-has-barriers', 'false');
    expect(screen.getByText(/Rota 100% Acessível/i)).toBeInTheDocument();

    const checkbox = screen.getByLabelText(/Priorizar rota acessível/i);
    fireEvent.click(checkbox);

    expect(screen.getByTestId('campus-map')).toHaveAttribute('data-has-barriers', 'true');
    expect(screen.getByText(/Contém .* barreira/i)).toBeInTheDocument();
  });

  it('permite avançar, voltar e reiniciar passos pelo Simulador Demo', () => {
    renderApp();

    expect(screen.getByTestId('campus-map')).toHaveAttribute('data-current-node', 'portaria');

    fireEvent.click(screen.getByRole('button', { name: /Avançar para o próximo passo/i }));
    expect(screen.getByTestId('campus-map')).toHaveAttribute('data-current-node', 'patio_externo');

    fireEvent.click(screen.getByRole('button', { name: /Passo anterior/i }));
    expect(screen.getByTestId('campus-map')).toHaveAttribute('data-current-node', 'portaria');

    fireEvent.click(screen.getByRole('button', { name: /Avançar para o próximo passo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Reiniciar simulação/i }));
    expect(screen.getByTestId('campus-map')).toHaveAttribute('data-current-node', 'portaria');
  });

  it('abre modal de QR Code e atualiza origem via simulação de totem', () => {
    renderApp();

    fireEvent.click(screen.getByRole('button', { name: /Abrir leitor de QR Code/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /TOTEM_BLOCO_CENTRAL/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('campus-map')).toHaveAttribute('data-current-node', 'bloco_central');
  });

  it('no Modo Surdo exibe card de Sinal em Libras e aciona vibração ao passar por barreira', () => {
    renderApp();

    fireEvent.click(screen.getByRole('radio', { name: /Modo Surdo/i }));
    expect(screen.getByText('Sinal em Libras')).toBeInTheDocument();

    // Desmarca evitar barreiras para passar pela barreira P2
    fireEvent.click(screen.getByLabelText(/Priorizar rota acessível/i));
    fireEvent.click(screen.getByRole('button', { name: /Avançar para o próximo passo/i }));

    expect(vibrateMock).toHaveBeenCalledWith([200, 100, 200]);
    expect(screen.getByRole('alert')).toHaveTextContent(/Alerta Visual & Tátil — Barreira P2/i);
  });

  it('no Modo Cego ativa alto contraste, narra em pt-BR, possui aria-live assertive e oculta mapa no modo Somente Texto', () => {
    renderApp();

    fireEvent.click(screen.getByRole('radio', { name: /Modo Cego/i }));

    expect(speakMock).toHaveBeenCalled();
    const lastCallText = speakMock.mock.calls[speakMock.mock.calls.length - 1][0].text;
    expect(lastCallText).toContain('Modo Cego ativado');

    const liveRegion = document.querySelector('[aria-live="assertive"]');
    expect(liveRegion).not.toBeNull();

    expect(screen.getByRole('button', { name: /^Repetir Instrução$/i })).toBeInTheDocument();
    const nextStepBtn = screen.getByRole('button', { name: /^Próximo Passo$/i });
    expect(nextStepBtn).toBeInTheDocument();
    const readAlertsBtn = screen.getByRole('button', { name: /^Ler Alertas de Barreira$/i });
    expect(readAlertsBtn).toBeInTheDocument();

    fireEvent.click(readAlertsBtn);
    expect(speakMock.mock.calls[speakMock.mock.calls.length - 1][0].text).toContain(
      'Nenhuma barreira física',
    );

    expect(screen.getByTestId('campus-map')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Alternar para visualização somente texto/i }),
    );
    expect(screen.queryByTestId('campus-map')).not.toBeInTheDocument();
  });

  it('permite buscar salas internas e navegar até a Diretoria e 5º Andar atualizando o pavimento no mapa', () => {
    renderApp();

    // Rota inicial vai da Portaria (Térreo) até Biblioteca (5º Andar) usando elevador
    expect(screen.getByTestId('campus-map')).toHaveAttribute('data-active-floor', '0');
    expect(screen.getByText(/Elevador Acessível/i)).toBeInTheDocument();

    // Avança até o passo do 5º Andar via Simulador Demo
    const nextBtn = screen.getByRole('button', { name: /Avançar para o próximo passo/i });
    fireEvent.click(nextBtn); // patio_externo (0)
    fireEvent.click(nextBtn); // rampa_acessivel (0)
    fireEvent.click(nextBtn); // c_0_hall (0)
    fireEvent.click(nextBtn); // c_5_hall (5)
    expect(screen.getByTestId('campus-map')).toHaveAttribute('data-active-floor', '5');

    // Busca pela Diretoria e seleciona como destino
    const searchInput = screen.getByLabelText(/Buscar destino interno/i);
    fireEvent.change(searchInput, { target: { value: 'Diretoria' } });
    fireEvent.click(screen.getByRole('button', { name: /Diretoria \/ Sala do Diretor/i }));

    expect(screen.getByLabelText(/Selecionar ponto de destino/i)).toHaveValue('c_0_diretoria');
  });

  it('index.html inclui o script oficial do Widget VLibras', () => {
    const htmlPath = path.resolve(process.cwd(), 'index.html');
    const html = fs.readFileSync(htmlPath, 'utf-8');
    expect(html).toContain('https://vlibras.gov.br/app/vlibras-plugin.js');
    expect(html).toContain('window.VLibras.Widget');
    expect(html).toContain('vw-access-button');
  });
});
