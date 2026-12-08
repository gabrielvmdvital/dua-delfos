# DUA Delfos — Navegação Acessível (FCAP - UPE)

MVP em formato **PWA (Static-First, custo zero)** para navegação assistida e acessível no campus da **FCAP - UPE (Recife/PE)**, construído conforme a especificação técnica em [.docs/arquiteture_imp.md](.docs/arquiteture_imp.md).

## Recursos Principais

- **Mapa Interativo Gratuito**: Leaflet + OpenStreetMap sem necessidade de API Key, com marcadores distintos para Pontos-Chave e Barreiras mapeadas (`P1`–`P6`).
- **Roteamento Consciente de Acessibilidade (`Dijkstra`)**: Penaliza trechos com barreiras físicas quando **"Priorizar rota acessível"** está ativo.
- **3 Modos de Operação Acessíveis**:
  - **Modo Padrão**: Mapa em destaque, filtro de barreiras, traçado visual da rota e roteiro passo a passo.
  - **Modo Surdo / Libras**: Cartão de instruções em fonte ampliada, setas direcionais, alertas visuais pulsantes + vibração (`navigator.vibrate`), card visual de **Sinal em Libras** e widget oficial **VLibras (Gov.br)**.
  - **Modo Cego / Baixa Visão**: Alto contraste WCAG AAA (`#000000` / `#FFD700` / `#FFFFFF`), botões com altura mínima de `56px`, narração automática em `pt-BR` via **Web Speech API**, região `aria-live="assertive"` e alternância para visualização **Somente Texto/Lista**.
- **Localização Híbrida para Demonstração**:
  - **Simulador de Rota (Modo Demo)**: Botões `Passo Anterior`, `Avançar Passo` e `Reiniciar`.
  - **Check-in via QR Code (`html5-qrcode`)**: Leitura via câmera e botões de simulação de QR para testes em desktop.
  - **GPS Opcional**: Localiza o nó mais próximo via `navigator.geolocation`.

## Scripts

```bash
npm install
npm run dev      # Servidor de desenvolvimento
npm test         # Testes unitários (Dijkstra) e integração acessível (React Testing Library)
npm run build    # Build de produção + geração do Service Worker PWA
npm run preview  # Pré-visualização local do build
```
