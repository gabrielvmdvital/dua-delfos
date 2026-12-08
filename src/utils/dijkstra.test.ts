import { describe, expect, it } from 'vitest';
import { CAMPUS_NODES } from '../data/campusFcap';
import { findAccessibleRoute, findNearestCampusNode } from './dijkstra';

describe('Campus FCAP Multi-Floor Graph & Dijkstra', () => {
  it('calcula rota entre quaisquer dois nós do campus (todas as salas, blocos e pavimentos)', () => {
    expect(CAMPUS_NODES.length).toBeGreaterThanOrEqual(45);
    for (const origin of CAMPUS_NODES) {
      for (const destination of CAMPUS_NODES) {
        const route = findAccessibleRoute(origin.id, destination.id, true);
        expect(route).not.toBeNull();
        expect(route!.nodes[0].id).toBe(origin.id);
        expect(route!.nodes[route!.nodes.length - 1].id).toBe(destination.id);
      }
    }
  });

  it('evita barreiras P2 e P3 quando avoidBarriers está ativo entre Portaria e Bloco Central', () => {
    const accessibleRoute = findAccessibleRoute('portaria', 'bloco_central', true);
    const shortRoute = findAccessibleRoute('portaria', 'bloco_central', false);

    expect(accessibleRoute).not.toBeNull();
    expect(shortRoute).not.toBeNull();

    expect(shortRoute!.nodes.some((n) => n.id === 'p2_entrada' || n.id === 'p3_corredor')).toBe(
      true,
    );
    expect(shortRoute!.hasInaccessibleSegments).toBe(true);

    expect(accessibleRoute!.nodes.some((n) => n.type === 'barrier')).toBe(false);
    expect(accessibleRoute!.hasInaccessibleSegments).toBe(false);
    expect(accessibleRoute!.barrierNodes).toHaveLength(0);
    expect(accessibleRoute!.totalDistanceMeters).toBeGreaterThan(shortRoute!.totalDistanceMeters);
  });

  it('calcula rota 100% acessível multi-andar até a Biblioteca (Bloco C - 5º Andar) usando elevador', () => {
    const accessibleRoute = findAccessibleRoute('portaria', 'biblioteca', true);
    const shortRoute = findAccessibleRoute('portaria', 'biblioteca', false);

    expect(accessibleRoute).not.toBeNull();
    expect(shortRoute).not.toBeNull();

    expect(accessibleRoute!.hasInaccessibleSegments).toBe(false);
    expect(accessibleRoute!.usesElevator).toBe(true);
    expect(accessibleRoute!.floorsVisited).toEqual([0, 5]);
    expect(accessibleRoute!.barrierNodes).toHaveLength(0);

    // Rota curta sem filtro passa por barreiras no térreo (P2/P3/P1)
    expect(shortRoute!.hasInaccessibleSegments).toBe(true);
    expect(shortRoute!.totalDistanceMeters).toBeLessThan(accessibleRoute!.totalDistanceMeters);
  });

  it('calcula rota acessível até Diretoria (Bloco C Térreo) e Coordenação de Mestrado (4º Andar)', () => {
    const diretoria = findAccessibleRoute('portaria', 'c_0_diretoria', true);
    const mestrado = findAccessibleRoute('portaria', 'c_4_mestrado', true);

    expect(diretoria).not.toBeNull();
    expect(diretoria!.hasInaccessibleSegments).toBe(false);
    expect(diretoria!.floorsVisited).toEqual([0]);

    expect(mestrado).not.toBeNull();
    expect(mestrado!.hasInaccessibleSegments).toBe(false);
    expect(mestrado!.usesElevator).toBe(true);
    expect(mestrado!.floorsVisited).toEqual([0, 4]);
  });

  it('sinaliza barreira vertical de escada ao ir para salas superiores do Bloco A (sem elevador)', () => {
    const profBlocoA = findAccessibleRoute('portaria', 'ab_1_professores', true);
    expect(profBlocoA).not.toBeNull();
    expect(profBlocoA!.usesStairs).toBe(true);
    expect(profBlocoA!.hasInaccessibleSegments).toBe(true);
    expect(profBlocoA!.floorsVisited).toEqual([0, 1]);
    // Ainda evita barreiras P1-P6 evitáveis no térreo
    expect(profBlocoA!.nodes.some((n) => Boolean(n.barrierCode))).toBe(false);
  });

  it('retorna fallback com aviso quando o destino é uma própria barreira (Xerox P4)', () => {
    const route = findAccessibleRoute('portaria', 'p4_xerox', true);
    expect(route).not.toBeNull();
    expect(route!.hasInaccessibleSegments).toBe(true);
    expect(route!.barrierNodes.some((b) => b.barrierCode === 'P4')).toBe(true);
  });

  it('encontra o nó térreo mais próximo via coordenadas GPS', () => {
    const nearest = findNearestCampusNode(-8.06113, -34.90372);
    expect(nearest).not.toBeNull();
    expect(nearest!.node.id).toBe('portaria');
    expect(nearest!.node.floor).toBe(0);
    expect(nearest!.distanceMeters).toBeLessThan(5);
  });
});
