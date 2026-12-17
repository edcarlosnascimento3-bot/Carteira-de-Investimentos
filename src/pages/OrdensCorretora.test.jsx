import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import Compra from './Compra';
import Venda from './Venda';
import Bonificacao from './Bonificacao';

const mocks = vi.hoisted(() => ({
  transactions: [],
  addTransaction: vi.fn(),
}));

vi.mock('../context/TransactionsContext', () => ({
  useTransactions: () => ({
    transactions: mocks.transactions,
    addTransaction: mocks.addTransaction,
  }),
}));

vi.mock('../context/UserContext', () => ({
  useUser: () => ({ userName: 'Teste' }),
}));

vi.mock('../context/RfManualContext', () => ({
  useRfManual: () => ({ updateRfManual: vi.fn() }),
}));

vi.mock('../services/tickerRegistry', () => ({
  getTickerInfo: () => null,
  saveTickerInfo: vi.fn(),
}));

const forms = [
  { Component: Compra, name: 'Compra', operacao: 'Compra', listId: 'corretoras-list-compra' },
  { Component: Venda, name: 'Venda', operacao: 'Venda', listId: 'corretoras-list-venda' },
  { Component: Bonificacao, name: 'Bonificação', operacao: 'Bonificação', listId: 'corretoras-list-bonificacao' },
];

const transactionsComCorretoras = [
  // corretora explícita salva na linha (coluna CORRETORA de Lançamentos)
  { ticker: 'BBAS3', corretora: 'XP' },
  { ticker: 'HGLG11', corretora: '  C6  ' },
  // sem corretora explícita, mas ticker mapeado em corretoraPorTicker (ex.: RICO)
  { ticker: 'PETR4', corretora: '' },
  { ticker: 'ITSA4' },
  // sem corretora e sem mapeamento
  { ticker: 'DESCONHECIDO11' },
];

function fillAndSubmit(container, corretora) {
  fireEvent.change(screen.getByPlaceholderText('Ex: PETR4'), { target: { value: 'PETR4' } });
  fireEvent.change(screen.getByPlaceholderText('Nome do ativo'), { target: { value: 'Petrobras' } });
  fireEvent.change(screen.getByPlaceholderText('00.000.000/0001-00'), { target: { value: '33.000.167/0001-01' } });
  fireEvent.change(container.querySelector('select'), { target: { value: 'Ação' } });
  fireEvent.change(screen.getByPlaceholderText('Selecione ou digite o segmento'), { target: { value: 'Energia' } });
  fireEvent.change(screen.getByPlaceholderText('Selecione ou digite a corretora'), { target: { value: corretora } });
  fireEvent.change(container.querySelector('input[type="date"]'), { target: { value: '2026-01-15' } });
  fireEvent.change(screen.getByPlaceholderText('0'), { target: { value: '10' } });
  fireEvent.change(screen.getAllByPlaceholderText('0,00')[0], { target: { value: '30' } });
  fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
}

describe.each(forms)('form $name - campo Corretora', ({ Component, operacao, listId }) => {
  beforeEach(() => {
    mocks.addTransaction.mockClear();
    mocks.transactions = transactionsComCorretoras;
  });

  afterEach(() => {
    cleanup();
  });

  it('traz as corretoras da coluna de Lançamentos (explícitas + por ticker) em ordem alfabética, sem duplicatas', () => {
    const { container } = render(<Component />);

    const corretoraInput = screen.getByPlaceholderText('Selecione ou digite a corretora');
    expect(corretoraInput).toHaveAttribute('list', listId);

    const options = [...container.querySelectorAll(`#${listId} option`)].map((o) => o.value);
    // C6 explícita; RICO vem do fallback por ticker (PETR4/ITSA4); XP explícita
    expect(options).toEqual(['C6', 'RICO', 'XP']);
  });

  it('fica logo após o campo Segmento', () => {
    render(<Component />);

    const segmentoInput = screen.getByPlaceholderText('Selecione ou digite o segmento');
    const corretoraInput = screen.getByPlaceholderText('Selecione ou digite a corretora');

    expect(segmentoInput.compareDocumentPosition(corretoraInput) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('salva a corretora digitada/selecionada no lançamento', () => {
    const { container } = render(<Component />);

    fillAndSubmit(container, '  Nova Corretora  ');

    expect(mocks.addTransaction).toHaveBeenCalledTimes(1);
    expect(mocks.addTransaction).toHaveBeenCalledWith(expect.objectContaining({
      operacao,
      corretora: 'Nova Corretora',
    }));
  });
});

describe('form Compra - sem corretoras cadastradas', () => {
  beforeEach(() => {
    mocks.addTransaction.mockClear();
    // Tickers sem corretora explícita e sem mapeamento em corretoraPorTicker
    mocks.transactions = [{ ticker: 'ZZZZ11' }, { ticker: 'YYYY11', corretora: '   ' }];
  });

  afterEach(() => {
    cleanup();
  });

  it('deixa o usuário digitar livremente e salva o valor', () => {
    const { container } = render(<Compra />);

    const corretoraInput = screen.getByPlaceholderText('Selecione ou digite a corretora');
    expect(corretoraInput).toBeInTheDocument();
    expect(container.querySelectorAll('#corretoras-list-compra option')).toHaveLength(0);

    fillAndSubmit(container, 'Corretora Livre');

    expect(mocks.addTransaction).toHaveBeenCalledWith(expect.objectContaining({
      operacao: 'Compra',
      corretora: 'Corretora Livre',
    }));
  });
});
