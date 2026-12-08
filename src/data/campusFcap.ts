export type NodeType =
  | 'entrance'
  | 'building'
  | 'service'
  | 'barrier'
  | 'classroom'
  | 'lab'
  | 'admin'
  | 'auditorium'
  | 'elevator'
  | 'stairs';

export type CampusBlock = 'Externo' | 'Bloco A' | 'Bloco B' | 'Bloco C';
export type FloorLevel = 0 | 1 | 2 | 3 | 4 | 5;
export type BarrierCode = 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6';
export type LibrasCue =
  | 'seguir'
  | 'esquerda'
  | 'direita'
  | 'atencao'
  | 'chegou'
  | 'subir'
  | 'descer';
export type DirectionCue =
  | 'seguir'
  | 'esquerda'
  | 'direita'
  | 'atencao'
  | 'subir'
  | 'descer';

export interface CampusNode {
  id: string;
  name: string;
  type: NodeType;
  block: CampusBlock;
  floor: FloorLevel;
  lat: number;
  lng: number;
  qrCodeId?: string;
  barrierCode?: BarrierCode;
  barrierAlert?: string;
  librasCue?: LibrasCue;
  description?: string;
}

export interface CampusEdge {
  from: string;
  to: string;
  distanceMeters: number;
  accessible: boolean;
  instruction: string;
  directionCue: DirectionCue;
  transitionType?: 'walk' | 'elevator' | 'stairs';
}

export const FLOOR_LABELS: Record<FloorLevel, string> = {
  0: 'Térreo',
  1: '1º Andar',
  2: '2º Andar',
  3: '3º Andar',
  4: '4º Andar',
  5: '5º Andar',
};

export const ALL_FLOORS: FloorLevel[] = [0, 1, 2, 3, 4, 5];

export const FCAP_CENTER: [number, number] = [-8.06075, -34.90345];

export const CAMPUS_NODES: CampusNode[] = [
  // =========================================================================
  // ÁREA EXTERNA & BARREIRAS FÍSICAS MAPEADAS (P1–P6) — TÉRREO
  // =========================================================================
  {
    id: 'portaria',
    name: 'Portaria Principal / Guarita',
    type: 'entrance',
    block: 'Externo',
    floor: 0,
    lat: -8.06113,
    lng: -34.90372,
    qrCodeId: 'TOTEM_PORTARIA',
    librasCue: 'seguir',
    description:
      'Totem Inteligente (Ponto Zero) — Av. Sport Clube do Recife, 252 - Madalena, Recife - PE, 50750-500.',
  },
  {
    id: 'patio_externo',
    name: 'Pátio Frontal Acessível (R. Prof. Benedito Monteiro)',
    type: 'service',
    block: 'Externo',
    floor: 0,
    lat: -8.06086,
    lng: -34.90386,
    qrCodeId: 'TOTEM_PATIO',
    librasCue: 'esquerda',
    description: 'Calçada e área externa nivelada junto à R. Prof. Benedito Monteiro.',
  },
  {
    id: 'hall_terreo',
    name: 'Jardim Interno / Acesso Oeste Bloco A',
    type: 'service',
    block: 'Externo',
    floor: 0,
    lat: -8.06096,
    lng: -34.90382,
    qrCodeId: 'TOTEM_HALL',
    librasCue: 'seguir',
    description: 'Área de circulação oeste-sul nivelada sem degraus.',
  },
  {
    id: 'rampa_acessivel',
    name: 'Passarela Lateral Acessível (Acesso Blocos B e C)',
    type: 'service',
    block: 'Externo',
    floor: 0,
    lat: -8.06055,
    lng: -34.90380,
    qrCodeId: 'TOTEM_PASSARELA',
    librasCue: 'seguir',
    description: 'Circulação térrea nivelada na lateral oeste que liga os Blocos A, B e C sem degraus.',
  },
  {
    id: 'p1_escada',
    name: 'Barreira P1 — Escadaria Principal (Acesso Nordeste)',
    type: 'barrier',
    block: 'Externo',
    floor: 0,
    lat: -8.06046,
    lng: -34.90324,
    qrCodeId: 'PONTO_P1',
    barrierCode: 'P1',
    barrierAlert: 'Atenção: escada sem rampa ou plataforma elevatória no ponto P1.',
    librasCue: 'atencao',
    description: 'Escadaria no canto nordeste (R. José Múcio Monteiro) sem rota acessível.',
  },
  {
    id: 'p2_entrada',
    name: 'Barreira P2 — Desnível na Entrada Interna',
    type: 'barrier',
    block: 'Externo',
    floor: 0,
    lat: -8.06102,
    lng: -34.90364,
    qrCodeId: 'PONTO_P2',
    barrierCode: 'P2',
    barrierAlert: 'Atenção: desnível irregular na entrada interna no ponto P2.',
    librasCue: 'atencao',
    description: 'Entrada interna sul-sudoeste com degrau irregular e risco de tropeço.',
  },
  {
    id: 'p3_corredor',
    name: 'Barreira P3 — Piso Irregular no Corredor',
    type: 'barrier',
    block: 'Externo',
    floor: 0,
    lat: -8.06097,
    lng: -34.90342,
    qrCodeId: 'PONTO_P3',
    barrierCode: 'P3',
    barrierAlert: 'Atenção: piso irregular com placas soltas e fendas no corredor no ponto P3.',
    librasCue: 'atencao',
    description: 'Corredor sul interno com placas soltas, fendas e buracos.',
  },
  {
    id: 'p4_xerox',
    name: 'Barreira P4 — Entrada do Xerox',
    type: 'barrier',
    block: 'Externo',
    floor: 0,
    lat: -8.06094,
    lng: -34.90315,
    qrCodeId: 'PONTO_XEROX',
    barrierCode: 'P4',
    barrierAlert: 'Atenção: entrada do Xerox com degrau elevado e largura reduzida no ponto P4.',
    librasCue: 'atencao',
    description: 'Serviço de cópias na ala leste-sul com degrau elevado e largura reduzida.',
  },
  {
    id: 'p5_rampa',
    name: 'Barreira P5 — Rampa Improvisada',
    type: 'barrier',
    block: 'Externo',
    floor: 0,
    lat: -8.06079,
    lng: -34.90316,
    qrCodeId: 'PONTO_P5',
    barrierCode: 'P5',
    barrierAlert: 'Atenção: rampa improvisada com inclinação fora da norma NBR 9050 no ponto P5.',
    librasCue: 'atencao',
    description: 'Rampa irregular na fachada leste (R. José Múcio Monteiro) sem sinalização tátil.',
  },
  {
    id: 'p6_desnivel',
    name: 'Barreira P6 — Desnível e Piso Danificado',
    type: 'barrier',
    block: 'Externo',
    floor: 0,
    lat: -8.06118,
    lng: -34.90295,
    qrCodeId: 'PONTO_P6',
    barrierCode: 'P6',
    barrierAlert: 'Atenção: desnível acentuado e piso danificado entre ambientes no ponto P6.',
    librasCue: 'atencao',
    description: 'Acesso sudeste (R. José Múcio Monteiro × Av. Sport Clube do Recife) com piso quebrado.',
  },

  // =========================================================================
  // BLOCO A & BLOCO B — TÉRREO (Planta BLOCO A E B 01_04)
  // =========================================================================
  {
    id: 'bloco_central',
    name: 'Bloco Central — Pátio / Circulação (Blocos A e B)',
    type: 'building',
    block: 'Bloco A',
    floor: 0,
    lat: -8.06084,
    lng: -34.90350,
    qrCodeId: 'TOTEM_BLOCO_CENTRAL',
    librasCue: 'seguir',
    description: 'Pátio coberto e eixo central de ligação térrea entre os Blocos A e B.',
  },
  {
    id: 'ab_0_sala_leitura',
    name: 'Sala de Leitura (Bloco A — Térreo)',
    type: 'service',
    block: 'Bloco A',
    floor: 0,
    lat: -8.06094,
    lng: -34.90368,
    qrCodeId: 'SALA_LEITURA_A0',
    librasCue: 'chegou',
    description: 'Sala de leitura no térreo oeste do Bloco A.',
  },
  {
    id: 'ab_0_refeitorio',
    name: 'Refeitório e Cozinha (Bloco A/B — Térreo)',
    type: 'service',
    block: 'Bloco B',
    floor: 0,
    lat: -8.06071,
    lng: -34.90364,
    qrCodeId: 'REFEITORIO_AB0',
    librasCue: 'chegou',
    description: 'Refeitório e cozinha no térreo oeste (Bloco B / apoio Bloco A).',
  },
  {
    id: 'ab_0_almoxarifado',
    name: 'Almoxarifado, Arquivo e Serviços Gerais (Bloco A — Térreo)',
    type: 'admin',
    block: 'Bloco A',
    floor: 0,
    lat: -8.06087,
    lng: -34.90372,
    librasCue: 'chegou',
    description: 'Setor de almoxarifado, arquivo morto, vestiário e serviços gerais.',
  },
  {
    id: 'ab_0_salas_a',
    name: 'Salas de Aula A-01 a A-03 (Bloco A — Térreo)',
    type: 'classroom',
    block: 'Bloco A',
    floor: 0,
    lat: -8.06092,
    lng: -34.90328,
    qrCodeId: 'SALAS_A0',
    librasCue: 'chegou',
    description: 'Três salas de aula na ala leste-sul do Bloco A (Térreo).',
  },
  {
    id: 'ab_0_salas_b',
    name: 'Salas de Aula B-01 a B-03 e W.C. (Bloco B — Térreo)',
    type: 'classroom',
    block: 'Bloco B',
    floor: 0,
    lat: -8.06070,
    lng: -34.90334,
    qrCodeId: 'SALAS_B0',
    librasCue: 'chegou',
    description: 'Três salas de aula e sanitários masculino/feminino no térreo do Bloco B.',
  },
  {
    id: 'ab_0_escada',
    name: 'Escada de Acesso ao 1º Andar (Bloco A/B — Térreo)',
    type: 'stairs',
    block: 'Bloco A',
    floor: 0,
    lat: -8.06078,
    lng: -34.90344,
    barrierAlert: 'Atenção: os pavimentos superiores dos Blocos A e B possuem acesso apenas por escadas (sem elevador).',
    librasCue: 'subir',
    description: 'Escadaria interna que liga o Térreo ao 1º e 2º Andares dos Blocos A e B.',
  },

  // =========================================================================
  // BLOCO A & BLOCO B — 1º ANDAR (Planta BLOCO A E B 02_04)
  // =========================================================================
  {
    id: 'ab_1_hall',
    name: 'Circulação / Hall 1º Andar (Blocos A e B)',
    type: 'stairs',
    block: 'Bloco A',
    floor: 1,
    lat: -8.06078,
    lng: -34.90346,
    barrierAlert: 'Atenção: acesso ao 1º andar dos Blocos A e B somente por escada.',
    librasCue: 'seguir',
    description: 'Patamar da escada e passarela de circulação do 1º andar.',
  },
  {
    id: 'ab_1_teatro',
    name: 'Teatro / Saguão e Palco (Bloco A — 1º Andar)',
    type: 'auditorium',
    block: 'Bloco A',
    floor: 1,
    lat: -8.06090,
    lng: -34.90372,
    qrCodeId: 'TEATRO_A1',
    librasCue: 'chegou',
    description: 'Teatro da FCAP com palco, saguão e sanitários no 1º andar oeste do Bloco A.',
  },
  {
    id: 'ab_1_informatica',
    name: 'Laboratório de Informática (Bloco A — 1º Andar)',
    type: 'lab',
    block: 'Bloco A',
    floor: 1,
    lat: -8.06088,
    lng: -34.90354,
    qrCodeId: 'LAB_INFO_A1',
    librasCue: 'chegou',
    description: 'Sala de Informática e arquivo de apoio no 1º andar do Bloco A.',
  },
  {
    id: 'ab_1_secretaria_graduacao',
    name: 'Secretaria de Graduação e Apoio (Bloco A — 1º Andar)',
    type: 'admin',
    block: 'Bloco A',
    floor: 1,
    lat: -8.06090,
    lng: -34.90344,
    qrCodeId: 'SEC_GRAD_A1',
    librasCue: 'chegou',
    description: 'Atendimento aos alunos de graduação e sala de apoio acadêmico.',
  },
  {
    id: 'ab_1_secretaria_escola',
    name: 'Secretaria da Escola e Coordenadoria (Bloco A — 1º Andar)',
    type: 'admin',
    block: 'Bloco A',
    floor: 1,
    lat: -8.06093,
    lng: -34.90328,
    librasCue: 'chegou',
    description: 'Secretaria da Escola e Coordenadoria na ala leste do 1º andar (Bloco A).',
  },
  {
    id: 'ab_1_professores',
    name: 'Sala de Professores (Bloco A — 1º Andar)',
    type: 'admin',
    block: 'Bloco A',
    floor: 1,
    lat: -8.06095,
    lng: -34.90318,
    qrCodeId: 'PROFESSORES_A1',
    librasCue: 'chegou',
    description: 'Sala de Professores na extremidade leste do 1º andar do Bloco A.',
  },
  {
    id: 'ab_1_salas_b',
    name: 'Salas de Aula B-101 a B-105 e W.C. (Bloco B — 1º Andar)',
    type: 'classroom',
    block: 'Bloco B',
    floor: 1,
    lat: -8.06069,
    lng: -34.90342,
    qrCodeId: 'SALAS_B1',
    librasCue: 'chegou',
    description: 'Cinco salas de aula e sanitários masculino/feminino no 1º andar do Bloco B.',
  },

  // =========================================================================
  // BLOCO A & BLOCO B — 2º ANDAR (Planta BLOCO A E B 03_04)
  // =========================================================================
  {
    id: 'ab_2_hall',
    name: 'Circulação / Hall 2º Andar (Blocos A e B)',
    type: 'stairs',
    block: 'Bloco A',
    floor: 2,
    lat: -8.06078,
    lng: -34.90346,
    barrierAlert: 'Atenção: acesso ao 2º andar dos Blocos A e B somente por escada.',
    librasCue: 'seguir',
    description: 'Patamar da escada e passarela de circulação do 2º andar.',
  },
  {
    id: 'ab_2_estagio',
    name: 'Divisão de Estágio (Bloco A — 2º Andar)',
    type: 'admin',
    block: 'Bloco A',
    floor: 2,
    lat: -8.06088,
    lng: -34.90354,
    qrCodeId: 'ESTAGIO_A2',
    librasCue: 'chegou',
    description: 'Setor de atendimento e convênios de estágio no 2º andar do Bloco A.',
  },
  {
    id: 'ab_2_da_direito',
    name: 'Diretório Acadêmico e Curso de Direito (Bloco A — 2º Andar)',
    type: 'service',
    block: 'Bloco A',
    floor: 2,
    lat: -8.06090,
    lng: -34.90346,
    librasCue: 'chegou',
    description: 'Diretório Acadêmico e espaço do Curso de Direito no 2º andar do Bloco A.',
  },
  {
    id: 'ab_2_consultoria',
    name: 'Sala de Consultoria (Bloco A — 2º Andar)',
    type: 'admin',
    block: 'Bloco A',
    floor: 2,
    lat: -8.06091,
    lng: -34.90339,
    librasCue: 'chegou',
    description: 'Consultoria acadêmica e empresarial no 2º andar do Bloco A.',
  },
  {
    id: 'ab_2_salas_a',
    name: 'Salas de Aula A-201 a A-203 (Bloco A — 2º Andar)',
    type: 'classroom',
    block: 'Bloco A',
    floor: 2,
    lat: -8.06093,
    lng: -34.90328,
    qrCodeId: 'SALAS_A2',
    librasCue: 'chegou',
    description: 'Três salas de aula na ala leste do 2º andar do Bloco A.',
  },
  {
    id: 'ab_2_conselho',
    name: 'Conselho de Gestão Acadêmico (Bloco A — 2º Andar)',
    type: 'admin',
    block: 'Bloco A',
    floor: 2,
    lat: -8.06095,
    lng: -34.90318,
    librasCue: 'chegou',
    description: 'Sala do Conselho de Gestão Acadêmico no 2º andar leste do Bloco A.',
  },
  {
    id: 'ab_2_salas_b',
    name: 'Salas de Aula B-201 a B-205 e W.C. (Bloco B — 2º Andar)',
    type: 'classroom',
    block: 'Bloco B',
    floor: 2,
    lat: -8.06069,
    lng: -34.90342,
    qrCodeId: 'SALAS_B2',
    librasCue: 'chegou',
    description: 'Cinco salas de aula e sanitários masculino/feminino no 2º andar do Bloco B.',
  },
  {
    id: 'ab_2_plateia',
    name: 'Plateia Superior / Cabine do Teatro (Bloco A — 2º Andar)',
    type: 'auditorium',
    block: 'Bloco A',
    floor: 2,
    lat: -8.06090,
    lng: -34.90372,
    librasCue: 'chegou',
    description: 'Acesso à plateia superior, antecâmara e cabine técnica do Teatro.',
  },

  // =========================================================================
  // BLOCO C — TÉRREO (Planta BLOCO C 01_07 — 2 Elevadores Acessíveis)
  // =========================================================================
  {
    id: 'c_0_hall',
    name: 'Hall Principal e Elevadores (Bloco C — Térreo)',
    type: 'elevator',
    block: 'Bloco C',
    floor: 0,
    lat: -8.06055,
    lng: -34.90348,
    qrCodeId: 'TOTEM_BLOCO_C',
    librasCue: 'seguir',
    description: 'Hall de entrada do Bloco C com 2 elevadores acessíveis (Térreo ao 5º Andar) e W.C.',
  },
  {
    id: 'c_0_recepcao',
    name: 'Recepção e Recursos Humanos (Bloco C — Térreo)',
    type: 'admin',
    block: 'Bloco C',
    floor: 0,
    lat: -8.06049,
    lng: -34.90366,
    qrCodeId: 'RECEPCAO_C0',
    librasCue: 'chegou',
    description: 'Recepção administrativa e setor de Recursos Humanos na ala oeste do Bloco C.',
  },
  {
    id: 'c_0_diretoria',
    name: 'Diretoria / Sala do Diretor (Bloco C — Térreo)',
    type: 'admin',
    block: 'Bloco C',
    floor: 0,
    lat: -8.06047,
    lng: -34.90373,
    qrCodeId: 'DIRETORIA_C0',
    librasCue: 'chegou',
    description: 'Gabinete da Diretoria da FCAP (Térreo oeste do Bloco C — acesso 100% acessível).',
  },
  {
    id: 'c_0_reunioes',
    name: 'Salas de Reuniões (Bloco C — Térreo)',
    type: 'admin',
    block: 'Bloco C',
    floor: 0,
    lat: -8.06045,
    lng: -34.90362,
    librasCue: 'chegou',
    description: 'Conjunto de três salas de reuniões no térreo administrativo do Bloco C.',
  },
  {
    id: 'c_0_assessoria',
    name: 'Assessoria, Gestão de Contratos e Divisão Adm. (Bloco C — Térreo)',
    type: 'admin',
    block: 'Bloco C',
    floor: 0,
    lat: -8.06052,
    lng: -34.90357,
    librasCue: 'chegou',
    description: 'Assessoria do Presidente, Gestão de Contratos e Divisão Administrativa.',
  },
  {
    id: 'c_0_auditorio',
    name: 'Auditório Principal (Bloco C — Térreo)',
    type: 'auditorium',
    block: 'Bloco C',
    floor: 0,
    lat: -8.06056,
    lng: -34.90335,
    qrCodeId: 'AUDITORIO_C0',
    librasCue: 'chegou',
    description: 'Auditório principal da FCAP com cabine técnica e climatização central.',
  },
  {
    id: 'c_0_refeitorio_ea',
    name: 'Refeitório da Escola de Aplicação (Bloco C — Térreo)',
    type: 'service',
    block: 'Bloco C',
    floor: 0,
    lat: -8.06058,
    lng: -34.90326,
    librasCue: 'chegou',
    description: 'Refeitório e cozinha na extremidade leste do Bloco C (Térreo).',
  },

  // =========================================================================
  // BLOCO C — 1º ANDAR (Planta BLOCO C 02_07)
  // =========================================================================
  {
    id: 'c_1_hall',
    name: 'Hall e Elevadores (Bloco C — 1º Andar)',
    type: 'elevator',
    block: 'Bloco C',
    floor: 1,
    lat: -8.06055,
    lng: -34.90348,
    librasCue: 'seguir',
    description: 'Hall dos elevadores, escada e sanitários (W.C. Masc./Fem.) do 1º andar.',
  },
  {
    id: 'c_1_salas_oeste',
    name: 'Salas de Aula C-101 a C-103 (Bloco C — 1º Andar)',
    type: 'classroom',
    block: 'Bloco C',
    floor: 1,
    lat: -8.06049,
    lng: -34.90364,
    qrCodeId: 'SALAS_C1_OESTE',
    librasCue: 'chegou',
    description: 'Três salas de aula na ala oeste do 1º andar do Bloco C.',
  },
  {
    id: 'c_1_sala_leste',
    name: 'Sala de Aula C-104 (Bloco C — 1º Andar)',
    type: 'classroom',
    block: 'Bloco C',
    floor: 1,
    lat: -8.06055,
    lng: -34.90338,
    librasCue: 'chegou',
    description: 'Sala de aula próxima aos elevadores na ala leste do 1º andar.',
  },
  {
    id: 'c_1_bradesco',
    name: 'Posto Banco Bradesco (Bloco C — 1º Andar)',
    type: 'service',
    block: 'Bloco C',
    floor: 1,
    lat: -8.06057,
    lng: -34.90330,
    librasCue: 'chegou',
    description: 'Espaço de atendimento bancário no 1º andar leste do Bloco C.',
  },

  // =========================================================================
  // BLOCO C — 2º ANDAR (Planta BLOCO C 03_07)
  // =========================================================================
  {
    id: 'c_2_hall',
    name: 'Hall e Elevadores (Bloco C — 2º Andar)',
    type: 'elevator',
    block: 'Bloco C',
    floor: 2,
    lat: -8.06055,
    lng: -34.90348,
    librasCue: 'seguir',
    description: 'Hall dos elevadores e sanitários do 2º andar do Bloco C.',
  },
  {
    id: 'c_2_coordenadoria',
    name: 'Coordenadoria e Recepção (Bloco C — 2º Andar)',
    type: 'admin',
    block: 'Bloco C',
    floor: 2,
    lat: -8.06050,
    lng: -34.90362,
    librasCue: 'chegou',
    description: 'Coordenadoria e recepção acadêmica no 2º andar do Bloco C.',
  },
  {
    id: 'secretaria',
    name: 'Secretaria Acadêmica / Pós-Graduação (Bloco C — 2º Andar)',
    type: 'admin',
    block: 'Bloco C',
    floor: 2,
    lat: -8.06052,
    lng: -34.90354,
    qrCodeId: 'TOTEM_SECRETARIA',
    librasCue: 'chegou',
    description: 'Secretaria de Pós-Graduação e Atendimento (acessível pelos elevadores do Bloco C).',
  },
  {
    id: 'c_2_salas',
    name: 'Salas de Aula C-201 a C-203 (Bloco C — 2º Andar)',
    type: 'classroom',
    block: 'Bloco C',
    floor: 2,
    lat: -8.06056,
    lng: -34.90335,
    qrCodeId: 'SALAS_C2',
    librasCue: 'chegou',
    description: 'Três salas de aula no 2º andar do Bloco C (1 oeste e 2 leste).',
  },

  // =========================================================================
  // BLOCO C — 3º ANDAR (Planta BLOCO C 04_07)
  // =========================================================================
  {
    id: 'c_3_hall',
    name: 'Hall e Elevadores (Bloco C — 3º Andar)',
    type: 'elevator',
    block: 'Bloco C',
    floor: 3,
    lat: -8.06055,
    lng: -34.90348,
    librasCue: 'seguir',
    description: 'Hall dos elevadores e sanitários do 3º andar do Bloco C.',
  },
  {
    id: 'c_3_professores',
    name: 'Sala dos Professores (Bloco C — 3º Andar)',
    type: 'admin',
    block: 'Bloco C',
    floor: 3,
    lat: -8.06052,
    lng: -34.90354,
    qrCodeId: 'PROFESSORES_C3',
    librasCue: 'chegou',
    description: 'Sala dos Professores no 3º andar do Bloco C (acessível por elevador).',
  },
  {
    id: 'c_3_adm_tec',
    name: 'ADM e TEC — Administração e Tecnologia (Bloco C — 3º Andar)',
    type: 'admin',
    block: 'Bloco C',
    floor: 3,
    lat: -8.06055,
    lng: -34.90342,
    librasCue: 'chegou',
    description: 'Setor de Administração e Tecnologia no 3º andar do Bloco C.',
  },
  {
    id: 'c_3_coord_seq',
    name: 'Coordenação dos Cursos Sequenciais (Bloco C — 3º Andar)',
    type: 'admin',
    block: 'Bloco C',
    floor: 3,
    lat: -8.06056,
    lng: -34.90336,
    librasCue: 'chegou',
    description: 'Coordenação dos Cursos Sequenciais na ala leste do 3º andar.',
  },
  {
    id: 'c_3_salas',
    name: 'Salas de Aula C-301 a C-303 (Bloco C — 3º Andar)',
    type: 'classroom',
    block: 'Bloco C',
    floor: 3,
    lat: -8.06049,
    lng: -34.90364,
    qrCodeId: 'SALAS_C3',
    librasCue: 'chegou',
    description: 'Três salas de aula no 3º andar do Bloco C (2 oeste e 1 leste).',
  },

  // =========================================================================
  // BLOCO C — 4º ANDAR (Planta BLOCO C 05_07)
  // =========================================================================
  {
    id: 'c_4_hall',
    name: 'Hall e Elevadores (Bloco C — 4º Andar)',
    type: 'elevator',
    block: 'Bloco C',
    floor: 4,
    lat: -8.06055,
    lng: -34.90348,
    librasCue: 'seguir',
    description: 'Hall dos elevadores e sanitários do 4º andar do Bloco C.',
  },
  {
    id: 'c_4_mestrado',
    name: 'Coordenação de Mestrado (Bloco C — 4º Andar)',
    type: 'admin',
    block: 'Bloco C',
    floor: 4,
    lat: -8.06048,
    lng: -34.90370,
    qrCodeId: 'MESTRADO_C4',
    librasCue: 'chegou',
    description: 'Coordenação e salas de apoio do Programa de Mestrado (ala oeste do 4º andar).',
  },
  {
    id: 'c_4_modateca',
    name: 'Modateca / Laboratório (Bloco C — 4º Andar)',
    type: 'lab',
    block: 'Bloco C',
    floor: 4,
    lat: -8.06056,
    lng: -34.90337,
    qrCodeId: 'MODATECA_C4',
    librasCue: 'chegou',
    description: 'Espaço temático Modateca na ala leste do 4º andar do Bloco C.',
  },
  {
    id: 'c_4_extensao',
    name: 'Coordenadoria de Extensão (Bloco C — 4º Andar)',
    type: 'admin',
    block: 'Bloco C',
    floor: 4,
    lat: -8.06058,
    lng: -34.90328,
    librasCue: 'chegou',
    description: 'Coordenadoria de Extensão e salas de projetos na extremidade leste do 4º andar.',
  },
  {
    id: 'c_4_salas',
    name: 'Salas de Aula C-401 a C-404 (Bloco C — 4º Andar)',
    type: 'classroom',
    block: 'Bloco C',
    floor: 4,
    lat: -8.06051,
    lng: -34.90358,
    qrCodeId: 'SALAS_C4',
    librasCue: 'chegou',
    description: 'Quatro salas de aula distribuídas ao longo do corredor do 4º andar do Bloco C.',
  },

  // =========================================================================
  // BLOCO C — 5º ANDAR (Planta BLOCO C 06_07 — Biblioteca e Laboratório)
  // =========================================================================
  {
    id: 'c_5_hall',
    name: 'Hall e Elevadores (Bloco C — 5º Andar)',
    type: 'elevator',
    block: 'Bloco C',
    floor: 5,
    lat: -8.06055,
    lng: -34.90348,
    librasCue: 'seguir',
    description: 'Hall dos elevadores e sanitários no 5º andar (acesso à Biblioteca).',
  },
  {
    id: 'biblioteca',
    name: 'Biblioteca FCAP / Salão de Estudos (Bloco C — 5º Andar)',
    type: 'building',
    block: 'Bloco C',
    floor: 5,
    lat: -8.06050,
    lng: -34.90362,
    qrCodeId: 'TOTEM_BIBLIOTECA',
    librasCue: 'chegou',
    description: 'Salão principal da Biblioteca FCAP (5º andar oeste do Bloco C — acessível por elevador).',
  },
  {
    id: 'c_5_estudo_individual',
    name: 'Sala de Estudo Individual (Bloco C — 5º Andar)',
    type: 'service',
    block: 'Bloco C',
    floor: 5,
    lat: -8.06055,
    lng: -34.90340,
    librasCue: 'chegou',
    description: 'Cabines e mesas para estudo individual na Biblioteca (5º andar).',
  },
  {
    id: 'c_5_informatica',
    name: 'Sala de Informática / Laboratório (Bloco C — 5º Andar)',
    type: 'lab',
    block: 'Bloco C',
    floor: 5,
    lat: -8.06056,
    lng: -34.90334,
    qrCodeId: 'LAB_INFO_C5',
    librasCue: 'chegou',
    description: 'Laboratório de informática acessível no 5º andar do Bloco C (junto à Biblioteca).',
  },
  {
    id: 'c_5_chefia',
    name: 'Chefia da Biblioteca (Bloco C — 5º Andar)',
    type: 'admin',
    block: 'Bloco C',
    floor: 5,
    lat: -8.06058,
    lng: -34.90328,
    librasCue: 'chegou',
    description: 'Sala da Chefia administrativa da Biblioteca no 5º andar leste.',
  },
];

function bidirectional(
  a: string,
  b: string,
  distanceMeters: number,
  accessible: boolean,
  forward: { instruction: string; directionCue: DirectionCue },
  backward: { instruction: string; directionCue: DirectionCue },
  transitionType: 'walk' | 'elevator' | 'stairs' = 'walk',
): CampusEdge[] {
  return [
    {
      from: a,
      to: b,
      distanceMeters,
      accessible,
      instruction: forward.instruction,
      directionCue: forward.directionCue,
      transitionType,
    },
    {
      from: b,
      to: a,
      distanceMeters,
      accessible,
      instruction: backward.instruction,
      directionCue: backward.directionCue,
      transitionType,
    },
  ];
}

export const CAMPUS_EDGES: CampusEdge[] = [
  // -------------------------------------------------------------------------
  // ROTAS EXTERNAS ACESSÍVEIS (Perímetro Oeste — R. Prof. Benedito Monteiro)
  // -------------------------------------------------------------------------
  ...bidirectional(
    'portaria',
    'patio_externo',
    34,
    true,
    {
      instruction: 'Vire à esquerda pela calçada nivelada junto à R. Prof. Benedito Monteiro por 34 metros até o Pátio Frontal Acessível.',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Siga pela calçada nivelada e vire à direita após 34 metros até a Portaria Principal.',
      directionCue: 'direita',
    },
  ),
  ...bidirectional(
    'patio_externo',
    'hall_terreo',
    14,
    true,
    {
      instruction: 'Siga 14 metros pela área nivelada até o Acesso Oeste do Bloco A.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Siga 14 metros até o Pátio Frontal Acessível.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'hall_terreo',
    'bloco_central',
    34,
    true,
    {
      instruction: 'Vire à direita pelo acesso nivelado oeste e caminhe 34 metros até o Pátio Central (Blocos A e B).',
      directionCue: 'direita',
    },
    {
      instruction: 'Saia pelo corredor oeste nivelado por 34 metros até o Jardim Interno.',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'patio_externo',
    'rampa_acessivel',
    36,
    true,
    {
      instruction: 'Siga em frente por 36 metros pela Passarela Lateral Acessível (sem degraus) rumo aos Blocos B e C.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Siga em frente por 36 metros pela passarela nivelada até o Pátio Frontal Acessível.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'rampa_acessivel',
    'bloco_central',
    40,
    true,
    {
      instruction: 'Vire à direita na passarela e caminhe 40 metros pelo térreo nivelado até o Bloco Central (Blocos A e B).',
      directionCue: 'direita',
    },
    {
      instruction: 'Vire à esquerda saindo do Bloco Central e siga 40 metros até a Passarela Lateral Acessível.',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'rampa_acessivel',
    'c_0_hall',
    36,
    true,
    {
      instruction: 'Vire à direita no acesso norte nivelado e siga 36 metros até o Hall e Elevadores do Bloco C.',
      directionCue: 'direita',
    },
    {
      instruction: 'Saia pela entrada oeste acessível do Bloco C e siga 36 metros até a Passarela Lateral Acessível.',
      directionCue: 'esquerda',
    },
  ),

  // -------------------------------------------------------------------------
  // ROTAS EXTERNAS COM BARREIRAS FÍSICAS P1–P6 (mais curtas, NÃO acessíveis)
  // -------------------------------------------------------------------------
  ...bidirectional(
    'portaria',
    'p2_entrada',
    15,
    false,
    {
      instruction: 'Siga em frente por 15 metros até a entrada interna com desnível (Barreira P2).',
      directionCue: 'atencao',
    },
    {
      instruction: 'Desça com cuidado pelo desnível (P2) e siga 15 metros até a Portaria Principal.',
      directionCue: 'atencao',
    },
  ),
  ...bidirectional(
    'p2_entrada',
    'p3_corredor',
    24,
    false,
    {
      instruction: 'Ultrapasse o desnível (P2) e siga à direita por 24 metros no corredor com piso irregular (Barreira P3).',
      directionCue: 'direita',
    },
    {
      instruction: 'Siga 24 metros pelo corredor irregular até o desnível da entrada interna (Barreira P2).',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'p3_corredor',
    'bloco_central',
    16,
    false,
    {
      instruction: 'Vire à esquerda após o trecho com fendas (P3) e siga 16 metros até o Bloco Central.',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Siga 16 metros para o sul até o corredor com placas soltas (Barreira P3).',
      directionCue: 'atencao',
    },
  ),
  ...bidirectional(
    'p3_corredor',
    'p4_xerox',
    28,
    false,
    {
      instruction: 'Siga para leste por 28 metros até a entrada do Xerox (Barreira P4: degrau e largura reduzida).',
      directionCue: 'direita',
    },
    {
      instruction: 'Desça o degrau do Xerox (P4) e siga 28 metros para oeste até o corredor (Barreira P3).',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'p4_xerox',
    'p5_rampa',
    18,
    false,
    {
      instruction: 'Siga 18 metros para o norte pela lateral leste até a rampa improvisada (Barreira P5).',
      directionCue: 'atencao',
    },
    {
      instruction: 'Continue 18 metros ao sul pela lateral leste até a entrada do Xerox (Barreira P4).',
      directionCue: 'atencao',
    },
  ),
  ...bidirectional(
    'p5_rampa',
    'bloco_central',
    36,
    false,
    {
      instruction: 'Entre pelo acesso leste após a rampa (P5) e siga 36 metros até o Bloco Central.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Siga para a fachada leste por 36 metros até a rampa improvisada (Barreira P5).',
      directionCue: 'atencao',
    },
  ),
  ...bidirectional(
    'p5_rampa',
    'p1_escada',
    36,
    false,
    {
      instruction: 'Siga 36 metros pelo lado leste (R. José Múcio Monteiro) até a Escadaria Principal (Barreira P1).',
      directionCue: 'atencao',
    },
    {
      instruction: 'Contorne o lado leste por 36 metros até a rampa improvisada (Barreira P5).',
      directionCue: 'atencao',
    },
  ),
  ...bidirectional(
    'p1_escada',
    'c_0_hall',
    16,
    false,
    {
      instruction: 'Suba a escadaria (P1) e siga 16 metros até o Hall Principal do Bloco C.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Saia pelo acesso nordeste por 16 metros até a Escadaria Principal (Barreira P1).',
      directionCue: 'atencao',
    },
  ),
  ...bidirectional(
    'bloco_central',
    'p1_escada',
    22,
    false,
    {
      instruction: 'Siga à direita rumo à R. José Múcio Monteiro por 22 metros até a Escadaria Principal (Barreira P1).',
      directionCue: 'atencao',
    },
    {
      instruction: 'Siga 22 metros após a escadaria (P1) até o Bloco Central.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'p4_xerox',
    'p6_desnivel',
    34,
    false,
    {
      instruction: 'Siga 34 metros para sudeste até o acesso com piso danificado (Barreira P6).',
      directionCue: 'atencao',
    },
    {
      instruction: 'Siga 34 metros em direção ao prédio até a entrada do Xerox (Barreira P4).',
      directionCue: 'atencao',
    },
  ),
  ...bidirectional(
    'portaria',
    'p6_desnivel',
    82,
    false,
    {
      instruction: 'Siga 82 metros pela calçada sul (Av. Sport Clube do Recife) até o acesso sudeste com piso danificado (Barreira P6).',
      directionCue: 'atencao',
    },
    {
      instruction: 'Siga 82 metros pela calçada sul até a Portaria Principal.',
      directionCue: 'seguir',
    },
  ),

  // -------------------------------------------------------------------------
  // BLOCO A & BLOCO B — TÉRREO (100% nivelado a partir de bloco_central)
  // -------------------------------------------------------------------------
  ...bidirectional(
    'bloco_central',
    'ab_0_sala_leitura',
    22,
    true,
    {
      instruction: 'Siga à esquerda pelo corredor oeste do Bloco A por 22 metros até a Sala de Leitura.',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Saia da Sala de Leitura e siga 22 metros à direita até o Bloco Central.',
      directionCue: 'direita',
    },
  ),
  ...bidirectional(
    'bloco_central',
    'ab_0_almoxarifado',
    24,
    true,
    {
      instruction: 'Siga 24 metros para a ala oeste do Bloco A até o Almoxarifado, Arquivo e Serviços Gerais.',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Volte 24 metros pelo corredor oeste até o Bloco Central.',
      directionCue: 'direita',
    },
  ),
  ...bidirectional(
    'bloco_central',
    'ab_0_refeitorio',
    20,
    true,
    {
      instruction: 'Siga 20 metros em direção à ala oeste do Bloco B até o Refeitório e Cozinha.',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Saia do Refeitório e siga 20 metros até o Bloco Central.',
      directionCue: 'direita',
    },
  ),
  ...bidirectional(
    'bloco_central',
    'ab_0_salas_a',
    24,
    true,
    {
      instruction: 'Siga à direita pelo corredor térreo do Bloco A por 24 metros até as Salas de Aula A-01 a A-03.',
      directionCue: 'direita',
    },
    {
      instruction: 'Siga 24 metros para oeste pelo corredor do Bloco A até o Bloco Central.',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'bloco_central',
    'ab_0_salas_b',
    22,
    true,
    {
      instruction: 'Atravesse o pátio coberto em direção ao Bloco B por 22 metros até as Salas de Aula B-01 a B-03 e W.C.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Saia do corredor do Bloco B e siga 22 metros até o Bloco Central.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'bloco_central',
    'ab_0_escada',
    10,
    true,
    {
      instruction: 'Caminhe 10 metros no pátio coberto até a base da Escada Interna dos Blocos A e B.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Siga 10 metros até o Pátio Central (Blocos A e B).',
      directionCue: 'seguir',
    },
  ),

  // Transição vertical Bloco A/B: SOMENTE ESCADAS (accessible: false)
  ...bidirectional(
    'ab_0_escada',
    'ab_1_hall',
    14,
    false,
    {
      instruction: 'Suba a escada interna dos Blocos A e B até o Hall do 1º Andar (atenção: sem elevador neste bloco).',
      directionCue: 'subir',
    },
    {
      instruction: 'Desça a escada interna do 1º Andar até o Térreo dos Blocos A e B.',
      directionCue: 'descer',
    },
    'stairs',
  ),
  ...bidirectional(
    'ab_1_hall',
    'ab_2_hall',
    14,
    false,
    {
      instruction: 'Suba a escada interna do 1º para o 2º Andar dos Blocos A e B (atenção: sem elevador neste bloco).',
      directionCue: 'subir',
    },
    {
      instruction: 'Desça a escada interna do 2º para o 1º Andar dos Blocos A e B.',
      directionCue: 'descer',
    },
    'stairs',
  ),

  // -------------------------------------------------------------------------
  // BLOCO A & BLOCO B — 1º ANDAR
  // -------------------------------------------------------------------------
  ...bidirectional(
    'ab_1_hall',
    'ab_1_teatro',
    28,
    true,
    {
      instruction: 'No 1º Andar, vire à direita pela passarela oeste por 28 metros até o Teatro / Saguão e Palco.',
      directionCue: 'direita',
    },
    {
      instruction: 'Saia do Saguão do Teatro e siga 28 metros até o Hall do 1º Andar.',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'ab_1_hall',
    'ab_1_informatica',
    14,
    true,
    {
      instruction: 'No 1º Andar do Bloco A, siga 14 metros até o Laboratório de Informática.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Saia do Laboratório de Informática e siga 14 metros até o Hall do 1º Andar.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'ab_1_hall',
    'ab_1_secretaria_graduacao',
    16,
    true,
    {
      instruction: 'No 1º Andar do Bloco A, caminhe 16 metros pelo corredor até a Secretaria de Graduação e Apoio.',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Saia da Secretaria de Graduação e siga 16 metros até o Hall do 1º Andar.',
      directionCue: 'direita',
    },
  ),
  ...bidirectional(
    'ab_1_secretaria_graduacao',
    'ab_1_secretaria_escola',
    18,
    true,
    {
      instruction: 'Continue pelo corredor leste do 1º Andar por 18 metros até a Secretaria da Escola e Coordenadoria.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Volte 18 metros pelo corredor do 1º Andar até a Secretaria de Graduação.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'ab_1_secretaria_escola',
    'ab_1_professores',
    12,
    true,
    {
      instruction: 'Siga 12 metros até o final do corredor leste do 1º Andar para chegar à Sala de Professores (Bloco A).',
      directionCue: 'seguir',
    },
    {
      instruction: 'Saia da Sala de Professores e siga 12 metros até a Secretaria da Escola.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'ab_1_hall',
    'ab_1_salas_b',
    16,
    true,
    {
      instruction: 'No 1º Andar, cruze a passarela para o Bloco B por 16 metros até as Salas de Aula B-101 a B-105 e W.C.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Saia do corredor do Bloco B (1º Andar) e siga 16 metros até o Hall central.',
      directionCue: 'seguir',
    },
  ),

  // -------------------------------------------------------------------------
  // BLOCO A & BLOCO B — 2º ANDAR
  // -------------------------------------------------------------------------
  ...bidirectional(
    'ab_2_hall',
    'ab_2_plateia',
    26,
    true,
    {
      instruction: 'No 2º Andar, siga 26 metros para oeste até a Plateia Superior / Cabine do Teatro.',
      directionCue: 'direita',
    },
    {
      instruction: 'Saia da Antecâmara da Plateia e siga 26 metros até o Hall do 2º Andar.',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'ab_2_hall',
    'ab_2_estagio',
    14,
    true,
    {
      instruction: 'No 2º Andar do Bloco A, caminhe 14 metros até a Divisão de Estágio.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Saia da Divisão de Estágio e siga 14 metros até o Hall do 2º Andar.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'ab_2_estagio',
    'ab_2_da_direito',
    10,
    true,
    {
      instruction: 'Continue 10 metros pelo corredor do 2º Andar até o Diretório Acadêmico e Curso de Direito.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Volte 10 metros pelo corredor até a Divisão de Estágio.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'ab_2_da_direito',
    'ab_2_consultoria',
    10,
    true,
    {
      instruction: 'Siga 10 metros pelo corredor leste até a Sala de Consultoria.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Volte 10 metros até o Diretório Acadêmico.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'ab_2_consultoria',
    'ab_2_salas_a',
    14,
    true,
    {
      instruction: 'Siga 14 metros pelo corredor do 2º Andar até as Salas de Aula A-201 a A-203.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Volte 14 metros até a Sala de Consultoria.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'ab_2_salas_a',
    'ab_2_conselho',
    14,
    true,
    {
      instruction: 'Siga 14 metros até a extremidade leste do 2º Andar para o Conselho de Gestão Acadêmico.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Saia do Conselho de Gestão Acadêmico e siga 14 metros até as Salas A-201 a A-203.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'ab_2_hall',
    'ab_2_salas_b',
    16,
    true,
    {
      instruction: 'No 2º Andar, cruze a passarela para o Bloco B por 16 metros até as Salas de Aula B-201 a B-205 e W.C.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Saia do corredor do Bloco B (2º Andar) e siga 16 metros até o Hall central.',
      directionCue: 'seguir',
    },
  ),

  // -------------------------------------------------------------------------
  // BLOCO C — ELEVADORES ACESSÍVEIS (Conexão direta entre todos os andares 0–5)
  // -------------------------------------------------------------------------
  ...ALL_FLOORS.flatMap((fromFloor) =>
    ALL_FLOORS.filter((toFloor) => toFloor > fromFloor).flatMap((toFloor) =>
      bidirectional(
        `c_${fromFloor}_hall`,
        `c_${toFloor}_hall`,
        4 + (toFloor - fromFloor) * 6,
        true,
        {
          instruction: `Pegue um dos Elevadores Acessíveis do Bloco C e suba do ${FLOOR_LABELS[fromFloor]} até o ${FLOOR_LABELS[toFloor]}.`,
          directionCue: 'subir',
        },
        {
          instruction: `Pegue um dos Elevadores Acessíveis do Bloco C e desça do ${FLOOR_LABELS[toFloor]} até o ${FLOOR_LABELS[fromFloor]}.`,
          directionCue: 'descer',
        },
        'elevator',
      ),
    ),
  ),

  // -------------------------------------------------------------------------
  // BLOCO C — SALAS DO TÉRREO (100% acessível)
  // -------------------------------------------------------------------------
  ...bidirectional(
    'c_0_hall',
    'c_0_assessoria',
    12,
    true,
    {
      instruction: 'No Térreo do Bloco C, vire à esquerda pelo corredor administrativo por 12 metros até a Assessoria, Contratos e Divisão Adm.',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Siga 12 metros para o Hall e Elevadores do Bloco C.',
      directionCue: 'direita',
    },
  ),
  ...bidirectional(
    'c_0_assessoria',
    'c_0_recepcao',
    12,
    true,
    {
      instruction: 'Continue 12 metros pelo corredor administrativo até a Recepção e Recursos Humanos.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Volte 12 metros pelo corredor administrativo até a Assessoria e Divisão Adm.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'c_0_recepcao',
    'c_0_diretoria',
    10,
    true,
    {
      instruction: 'Siga 10 metros passando pela Recepção até a Diretoria / Sala do Diretor.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Saia da Diretoria e siga 10 metros até a Recepção.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'c_0_recepcao',
    'c_0_reunioes',
    8,
    true,
    {
      instruction: 'Vire à direita na Recepção e caminhe 8 metros até as Salas de Reuniões.',
      directionCue: 'direita',
    },
    {
      instruction: 'Saia das Salas de Reuniões e siga 8 metros até a Recepção.',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'c_0_hall',
    'c_0_auditorio',
    16,
    true,
    {
      instruction: 'No Térreo do Bloco C, vire à direita e caminhe 16 metros até o Auditório Principal.',
      directionCue: 'direita',
    },
    {
      instruction: 'Saia do Auditório Principal e siga 16 metros à esquerda até o Hall dos Elevadores.',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'c_0_auditorio',
    'c_0_refeitorio_ea',
    18,
    true,
    {
      instruction: 'Continue 18 metros para leste após o Auditório até o Refeitório da Escola de Aplicação.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Siga 18 metros para oeste até o Auditório Principal.',
      directionCue: 'seguir',
    },
  ),

  // -------------------------------------------------------------------------
  // BLOCO C — SALAS DO 1º ANDAR
  // -------------------------------------------------------------------------
  ...bidirectional(
    'c_1_hall',
    'c_1_salas_oeste',
    18,
    true,
    {
      instruction: 'Saindo do elevador no 1º Andar, vire à esquerda pelo corredor por 18 metros até as Salas de Aula C-101 a C-103.',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Siga 18 metros para o Hall e Elevadores do 1º Andar.',
      directionCue: 'direita',
    },
  ),
  ...bidirectional(
    'c_1_hall',
    'c_1_sala_leste',
    12,
    true,
    {
      instruction: 'Saindo do elevador no 1º Andar, vire à direita por 12 metros até a Sala de Aula C-104.',
      directionCue: 'direita',
    },
    {
      instruction: 'Volte 12 metros até o Hall dos Elevadores (1º Andar).',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'c_1_sala_leste',
    'c_1_bradesco',
    10,
    true,
    {
      instruction: 'Continue 10 metros pelo corredor leste até o Posto Banco Bradesco.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Volte 10 metros até a Sala de Aula C-104.',
      directionCue: 'seguir',
    },
  ),

  // -------------------------------------------------------------------------
  // BLOCO C — SALAS DO 2º ANDAR
  // -------------------------------------------------------------------------
  ...bidirectional(
    'c_2_hall',
    'secretaria',
    10,
    true,
    {
      instruction: 'Saindo do elevador no 2º Andar, vire à esquerda por 10 metros até a Secretaria Acadêmica / Pós-Graduação.',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Saia da Secretaria de Pós-Graduação e siga 10 metros até o Hall dos Elevadores (2º Andar).',
      directionCue: 'direita',
    },
  ),
  ...bidirectional(
    'secretaria',
    'c_2_coordenadoria',
    12,
    true,
    {
      instruction: 'Continue 12 metros para oeste pelo corredor do 2º Andar até a Coordenadoria e Recepção.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Volte 12 metros pelo corredor até a Secretaria de Pós-Graduação.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'c_2_hall',
    'c_2_salas',
    16,
    true,
    {
      instruction: 'Saindo do elevador no 2º Andar, vire à direita por 16 metros até as Salas de Aula C-201 a C-203.',
      directionCue: 'direita',
    },
    {
      instruction: 'Volte 16 metros até o Hall dos Elevadores (2º Andar).',
      directionCue: 'esquerda',
    },
  ),

  // -------------------------------------------------------------------------
  // BLOCO C — SALAS DO 3º ANDAR
  // -------------------------------------------------------------------------
  ...bidirectional(
    'c_3_hall',
    'c_3_professores',
    10,
    true,
    {
      instruction: 'Saindo do elevador no 3º Andar, vire à esquerda e caminhe 10 metros até a Sala dos Professores (Bloco C).',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Saia da Sala dos Professores e siga 10 metros até o Hall dos Elevadores (3º Andar).',
      directionCue: 'direita',
    },
  ),
  ...bidirectional(
    'c_3_professores',
    'c_3_salas',
    16,
    true,
    {
      instruction: 'Continue 16 metros para oeste no corredor do 3º Andar até as Salas de Aula C-301 a C-303.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Volte 16 metros pelo corredor até a Sala dos Professores.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'c_3_hall',
    'c_3_adm_tec',
    10,
    true,
    {
      instruction: 'Saindo do elevador no 3º Andar, vire à direita por 10 metros até o setor ADM e TEC.',
      directionCue: 'direita',
    },
    {
      instruction: 'Volte 10 metros até o Hall dos Elevadores (3º Andar).',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'c_3_adm_tec',
    'c_3_coord_seq',
    10,
    true,
    {
      instruction: 'Continue 10 metros pelo corredor leste até a Coordenação dos Cursos Sequenciais.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Volte 10 metros até o setor ADM e TEC.',
      directionCue: 'seguir',
    },
  ),

  // -------------------------------------------------------------------------
  // BLOCO C — SALAS DO 4º ANDAR
  // -------------------------------------------------------------------------
  ...bidirectional(
    'c_4_hall',
    'c_4_salas',
    12,
    true,
    {
      instruction: 'Saindo do elevador no 4º Andar, siga 12 metros pelo corredor até as Salas de Aula C-401 a C-404.',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Volte 12 metros até o Hall dos Elevadores (4º Andar).',
      directionCue: 'direita',
    },
  ),
  ...bidirectional(
    'c_4_salas',
    'c_4_mestrado',
    16,
    true,
    {
      instruction: 'Continue 16 metros até a extremidade oeste do 4º Andar para chegar à Coordenação de Mestrado.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Saia da Coordenação de Mestrado e siga 16 metros até as Salas C-401 a C-404.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'c_4_hall',
    'c_4_modateca',
    14,
    true,
    {
      instruction: 'Saindo do elevador no 4º Andar, vire à direita por 14 metros até a Modateca / Laboratório.',
      directionCue: 'direita',
    },
    {
      instruction: 'Volte 14 metros até o Hall dos Elevadores (4º Andar).',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'c_4_modateca',
    'c_4_extensao',
    14,
    true,
    {
      instruction: 'Continue 14 metros até o final do corredor leste do 4º Andar para a Coordenadoria de Extensão.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Volte 14 metros até a Modateca.',
      directionCue: 'seguir',
    },
  ),

  // -------------------------------------------------------------------------
  // BLOCO C — SALAS DO 5º ANDAR (Biblioteca, Estudo Individual, Informática, Chefia)
  // -------------------------------------------------------------------------
  ...bidirectional(
    'c_5_hall',
    'biblioteca',
    14,
    true,
    {
      instruction: 'Saindo do elevador no 5º Andar, vire à esquerda e siga 14 metros até o Salão da Biblioteca FCAP.',
      directionCue: 'esquerda',
    },
    {
      instruction: 'Saia do Salão da Biblioteca e siga 14 metros até o Hall dos Elevadores (5º Andar).',
      directionCue: 'direita',
    },
  ),
  ...bidirectional(
    'c_5_hall',
    'c_5_estudo_individual',
    10,
    true,
    {
      instruction: 'No 5º Andar, vire à direita por 10 metros até a Sala de Estudo Individual.',
      directionCue: 'direita',
    },
    {
      instruction: 'Volte 10 metros até o Hall dos Elevadores (5º Andar).',
      directionCue: 'esquerda',
    },
  ),
  ...bidirectional(
    'c_5_estudo_individual',
    'c_5_informatica',
    8,
    true,
    {
      instruction: 'Continue 8 metros para leste até a Sala de Informática / Laboratório do 5º Andar.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Volte 8 metros até a Sala de Estudo Individual.',
      directionCue: 'seguir',
    },
  ),
  ...bidirectional(
    'c_5_informatica',
    'c_5_chefia',
    10,
    true,
    {
      instruction: 'Siga 10 metros até o final da ala leste do 5º Andar para a Chefia da Biblioteca.',
      directionCue: 'seguir',
    },
    {
      instruction: 'Saia da Chefia e siga 10 metros até a Sala de Informática.',
      directionCue: 'seguir',
    },
  ),
];

export const CAMPUS_NODE_MAP: Record<string, CampusNode> = Object.fromEntries(
  CAMPUS_NODES.map((node) => [node.id, node]),
);
