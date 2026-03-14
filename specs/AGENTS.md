# Specs — Formato de Especificação

Antes de implementar qualquer feature nova, crie um arquivo `.md` neste diretório descrevendo o que será feito.

## Estrutura do arquivo

```md
# Especificação: <Nome da Feature>

> Contexto resumido (ex: baseado em qual design, issue ou requisito).

---

## Visão Geral

O que a feature faz e por que existe.

---

## Estrutura de Arquivos

Quais arquivos serão criados ou alterados.

---

## Detalhes de Implementação

Schemas, contratos de API, fluxos, regras de negócio — o que for relevante.
Use sub-seções conforme necessário.
```

## Convenções

- Nome do arquivo: `kebab-case.md` (ex: `ai-analysis.md`)
- Foco no **o quê** e **por quê**, não no **como** (o código resolve o como)
- Mantenha conciso — spec longa demais não é lida
- Inclua exemplos de código/schema quando ajudar a disambiguar
