/* R4 S3: the Rubik cube's scramble and its solution. Moves are quarter turns of
   one layer about the x axis (axis 0) or the y axis (axis 1), layer -1 / 0 / 1,
   s = +1 / -1 the direction (RubikCube `turn`). The scramble alternates axes, so no
   two neighbours cancel. SOLVE is SCRAMBLE reversed with each s negated: applied
   to the scrambled cube it restores the solved one.

   The 15 service states are k = 3 * category + service (0..14). State 0 (Strategy >
   Operational diagnosis) is the fully scrambled cube; state 14 (Automation > Data
   workflows) is solved. Each of the 14 transitions k -> k+1 plays two solve moves. */
export type SolveMove = { axis: 0 | 1; layer: -1 | 0 | 1; s: 1 | -1 };

export const SCRAMBLE: readonly SolveMove[] = [
  { axis: 0, layer: -1, s: 1 },
  { axis: 1, layer: 1, s: -1 },
  { axis: 0, layer: 0, s: 1 },
  { axis: 1, layer: -1, s: 1 },
  { axis: 0, layer: 1, s: -1 },
  { axis: 1, layer: 0, s: 1 },
  { axis: 0, layer: -1, s: -1 },
  { axis: 1, layer: 1, s: 1 },
  { axis: 0, layer: 1, s: 1 },
  { axis: 1, layer: -1, s: -1 },
  { axis: 0, layer: 0, s: -1 },
  { axis: 1, layer: 0, s: -1 },
  { axis: 0, layer: 1, s: 1 },
  { axis: 1, layer: 1, s: -1 },
  { axis: 0, layer: -1, s: 1 },
  { axis: 1, layer: -1, s: 1 },
  { axis: 0, layer: 0, s: 1 },
  { axis: 1, layer: 1, s: 1 },
  { axis: 0, layer: 1, s: -1 },
  { axis: 1, layer: 0, s: 1 },
  { axis: 0, layer: -1, s: -1 },
  { axis: 1, layer: -1, s: -1 },
  { axis: 0, layer: 0, s: -1 },
  { axis: 1, layer: 1, s: -1 },
  { axis: 0, layer: 1, s: 1 },
  { axis: 1, layer: 0, s: -1 },
  { axis: 0, layer: -1, s: 1 },
  { axis: 1, layer: -1, s: 1 },
];

const opposite = (s: 1 | -1): 1 | -1 => (s === 1 ? -1 : 1);

export const SOLVE: readonly SolveMove[] = [...SCRAMBLE].reverse().map((m) => ({ ...m, s: opposite(m.s) }));

export const SOLVE_STATES = 15;
export const SOLVE_MOVES_PER_STATE = 2;

/** the state of a service: category index 0..4, service index 0..2 */
export const solveState = (category: number, service: number) =>
  Math.max(0, Math.min(SOLVE_STATES - 1, 3 * category + service));

/** the moves that take the cube from state `from` to state `to` (forward: the
    solve moves; backward: those moves undone, last first) */
export function solveMoves(from: number, to: number): SolveMove[] {
  const n = SOLVE_MOVES_PER_STATE;
  if (to >= from) return SOLVE.slice(from * n, to * n).map((m) => ({ ...m }));
  return SOLVE.slice(to * n, from * n)
    .reverse()
    .map((m) => ({ ...m, s: opposite(m.s) }));
}
