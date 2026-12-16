import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import Principal from './Principal';

const mocks = vi.hoisted(() => ({
  transactions: [],
}));

vi.mock('../context/TransactionsContext', () => ({
  useTransactions: () => ({ transactions: mocks.transactions }),
}));

vi.mock('../context/ProventosContext', () => ({
  useProventos: () => ({ proventos: [] }),
}));

vi.mock('../context/RfManualContext', () => ({
  useRfManual: () => ({ rfManual: {} }),
}));

vi.mock('../hooks/usePrices', () => ({
  usePrices: () => ({ prices: {}, changes: {} }),
}));

vi.mock('../components/LogoImage', () => ({
  default: () => null,
}));

function transactionsWithTickers(count) {
  return Array.from({ length: count }, (_, i) => ({
    ticker: `TICK${i}11`,
    ativo: `Ativo ${i}`,
    tipo: 'FII',
    operacao: 'Compra',
    data: '01/01/2026',
    ano: 2026,
    quantidade: 10,
    valor: 10,
    taxa: 0,
    investido: 100,
  }));
}

describe('Principal — velocidade do ticker tape', () => {
  afterEach(() => {
    cleanup();
  });

  it('mantém 120s para uma carteira de referência com 15 ativos', () => {
    mocks.transactions = transactionsWithTickers(15);

    const { container } = render(<Principal />);

    expect(container.querySelector('.ticker-track').style.animationDuration).toBe('120s');
  });

  it('reduz a duração para carteiras menores, mantendo a mesma velocidade por ativo', () => {
    mocks.transactions = transactionsWithTickers(3);

    const { container } = render(<Principal />);

    // Antes: 120s fixos para 3 ativos (rolagem muito lenta).
    // Agora: 3 ativos x 8s = 24s, mesma velocidade de antes para 15 ativos.
    expect(container.querySelector('.ticker-track').style.animationDuration).toBe('24s');
  });

  it('usa duração mínima de 8s mesmo sem ativos', () => {
    mocks.transactions = [];

    const { container } = render(<Principal />);

    expect(container.querySelector('.ticker-track').style.animationDuration).toBe('8s');
  });
});
