Especificação Técnica — MVP de Navegação Acessível (FCAP - UPE)

1. Visão Geral do Projeto

Construir um MVP funcional em formato PWA (Progressive Web App) para navegação assistida no campus da FCAP - UPE (Recife/PE), operando com custo zero (arquitetura Static-First, sem backend pago e sem APIs que exijam cartão de crédito).

O aplicativo deve suportar 3 modos de operação acessíveis, roteamento client-side consciente de barreiras físicas (pontos P1 a P6 levantados no campus) e um modo de simulação + check-in via QR Code para garantir demonstração confiável em ambientes fechados (onde o GPS falha).

2. Stack Tecnológica Obrigatória

Framework: React + Vite + TypeScript

Estilização: Tailwind CSS

Mapas: leaflet e react-leaflet com tiles gratuitos do OpenStreetMap (https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png)

Ícones: lucide-react

Leitor de QR Code: html5-qrcode

Voz (TTS): Web Speech API nativa (window.speechSynthesis em pt-BR)

Alertas Táteis: Vibration API nativa (navigator.vibrate) com fallback visual (flash/borda pulsante)

Libras: Script oficial do Widget VLibras (Gov.br) no index.html + componente de instrução visual preparado para GIFs/vídeos curtos

PWA: vite-plugin-pwa (ou manifest.json + ícones básicos)

3. Estrutura de Pastas Sugerida

src/
├── components/
│   ├── MapView.tsx             # Mapa Leaflet, marcadores, rota e barreiras P1-P6
│   ├── ModeSelector.tsx        # Seletor acessível dos 3 modos (Padrão, Surdo, Cego)
│   ├── RouteControls.tsx       # Seleção de Origem/Destino e opção "Evitar barreiras"
│   ├── NavigationPanel.tsx     # Painel passo a passo (adapta-se ao modo ativo)
│   ├── QrScannerModal.tsx      # Leitor de QR Code para check-in nos pontos (Totem)
│   └── DemoSimulatorBar.tsx    # Barra discreta para simular avanço passo a passo na demo
├── data/
│   └── campusFcap.ts           # Grafo do campus (nós, arestas, coordenadas e barreiras P1-P6)
├── hooks/
│   ├── useSpeech.ts            # Wrapper para Web Speech API (falar, parar, repetir)
│   └── useAccessibilityMode.ts # Estado global do modo ativo e preferências
├── utils/
│   └── dijkstra.ts             # Algoritmo de menor caminho com peso para acessibilidade
├── App.tsx
└── main.tsx


4. Modelo de Dados do Campus (src/data/campusFcap.ts)

Utilizar coordenadas reais aproximadas da FCAP - UPE (centro aproximado: lat: -8.0628, lng: -34.9016, delimitada pela Av. Sport Clube do Recife, R. Prof. Benedito Monteiro e R. José Múcio Monteiro).

4.1. Nós (Pontos-Chave e Barreiras)

Cada nó deve seguir a interface:

export interface CampusNode {
  id: string;
  name: string;
  type: 'entrance' | 'building' | 'service' | 'barrier';
  lat: number;
  lng: number;
  qrCodeId?: string; // Ex: "TOTEM_PORTARIA", "PONTO_P3", "PONTO_XEROX"
  barrierCode?: 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6';
  barrierAlert?: string; // Alerta narrado/exibido ao passar pelo ponto
  librasCue?: 'seguir' | 'esquerda' | 'direita' | 'atencao' | 'chegou';
}


Pontos mínimos obrigatórios no grafo:

portaria: Portaria Principal / Guarita (Totem Inteligente — Ponto Zero)

p1_escada: Barreira P1 — Escadaria principal sem rota alternativa (alerta: "Atenção: escada sem rampa ou plataforma elevatória no ponto P1.")

p2_entrada: Barreira P2 — Desnível irregular na entrada interna

p3_corredor: Barreira P3 — Piso irregular com placas soltas e fendas no corredor

p4_xerox: Barreira P4 — Entrada do Xerox com degrau elevado e largura reduzida

p5_rampa: Barreira P5 — Rampa improvisada fora da norma NBR 9050

p6_desnivel: Barreira P6 — Desnível acentuado e piso danificado entre ambientes

biblioteca: Biblioteca FCAP

secretaria: Secretaria Acadêmica

bloco_central: Bloco Central / Salas de Aula

4.2. Arestas (Trechos)

export interface CampusEdge {
  from: string;
  to: string;
  distanceMeters: number;
  accessible: boolean; // false se passar por escada/barreira intransponível
  instruction: string; // Ex: "Siga em frente por 30 metros pelo corredor central."
  directionCue: 'seguir' | 'esquerda' | 'direita' | 'atencao';
}


5. Requisitos Funcionais — Os 3 Modos de Operação

5.1. Modo Padrão (standard)

Mapa interativo ocupando a maior parte da tela com marcadores distintos para Pontos-Chave (azul) e Barreiras P1–P6 (vermelho/âmbar com popup explicativo).

Seleção simplificada de Origem e Destino via <select> acessível.

Checkbox "Priorizar rota acessível (evitar escadas/barreiras)" que penaliza arestas com accessible: false no algoritmo de Dijkstra.

Traçado visual da rota (Polyline) no mapa e lista resumida de passos.

5.2. Modo para Pessoas Surdas ou com Deficiência Auditiva (deaf)

Cartão de instrução em alto destaque visual no topo/centro da tela com tipografia grande, ícones direcionais claros (setas grandes) e legendas objetivas passo a passo.

Alertas visuais e táteis: Ao avançar para um passo com barreira (P1–P6), acionar navigator.vibrate([200, 100, 200]) e aplicar animação de destaque visual (borda/banner pulsante em amarelo/vermelho).

Suporte a Libras:

Garantir integração funcional do Widget VLibras no index.html.

Exibir um card visual de "Sinal em Libras" correspondente ao comando atual (seguir, esquerda, direita, atencao, chegou), usando componentes visuais/SVG animados ou placeholders prontos para substituição por GIFs/MP4 curtos.

5.3. Modo para Pessoas Cegas ou com Baixa Visão (blind)

Alto Contraste (WCAG AAA): Fundo preto (#000000), texto amarelo vivo (#FFD700) ou branco (#FFFFFF), bordas grossas e botões com altura mínima de 56px.

Navegação Guiada por Voz (TTS):

Ao calcular a rota ou avançar um passo, narrar automaticamente em pt-BR a instrução e eventuais alertas de barreira (P1–P6).

Botões amplos e fixos: "Repetir Instrução", "Próximo Passo", "Ler Alertas de Barreira".

Compatibilidade com Leitores de Tela (TalkBack / VoiceOver):

Usar HTML5 semântico (<main>, <nav>, <header>, <button>).

Incluir região aria-live="assertive" para anunciar automaticamente mudanças de passo e alertas de barreira.

Permitir alternar para visualização "Somente Texto/Lista" (ocultando o mapa visual para não poluir a navegação por foco/teclado).

6. Estratégia de Localização Híbrida (Proteção para Demo)

Implementar 3 formas de atualizar a posição atual do usuário no mapa:

Modo Simulação de Rota (Obrigatório na Demo): Barra de controle na parte inferior com botões ◀ Passo Anterior, ▶ Avançar Passo e ↺ Reiniciar. Cada clique move o marcador do usuário para o próximo nó da rota calculada e dispara automaticamente TTS (Modo Cego) ou vibração/alerta visual (Modo Surdo).

Check-in via QR Code (QrScannerModal.tsx): Botão "Escanear QR Code (Totem)" que abre a câmera via html5-qrcode. Ao ler um código correspondente a um qrCodeId (ex: TOTEM_PORTARIA), define aquele nó como a Origem atual e anuncia a localização. Incluir também botões de "Simular Leitura de QR" dentro do modal para testes em desktop sem câmera.

GPS Real (Opcional): Botão "Usar meu GPS" via navigator.geolocation.getCurrentPosition, que encontra o nó mais próximo no grafo.

7. Checklist de Implementação e Critérios de Aceitação

[ ] Projeto compila sem erros com npm run build (pronto para deploy na Vercel/GitHub Pages).

[ ] Mapa da FCAP carrega gratuitamente via OpenStreetMap sem necessidade de API Key.

[ ] Algoritmo de Dijkstra calcula rotas entre quaisquer dois pontos e respeita o filtro de acessibilidade.

[ ] Os 3 modos (standard, deaf, blind) alteram claramente o layout, contraste, feedback sonoro e visual.

[ ] A Web Speech API narra instruções em português (pt-BR) no Modo Cego.

[ ] O Modo Simulação permite percorrer toda a rota passo a passo durante a apresentação sem depender de GPS.

[ ] O Widget VLibras está carregado corretamente no index.html.

[ ] Toda a interface é navegável por teclado (Tab, Enter, Space) e possui rótulos aria-label claros.