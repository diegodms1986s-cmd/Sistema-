# Agenda Buddy

Sistema de **agenda e controle de clientes** para a conta `diegodms1986s-cmd`.

Feito para usar no **celular**: abra no Chrome, toque nos 3 pontinhos e **Instalar app**. Os dados ficam neste aparelho (com backup JSON).

## O que o app faz

- Agenda do dia e da semana
- Cadastro de clientes, com WhatsApp
- Serviços (duração e preço)
- Empresa, horários e profissionais
- Evita dois atendimentos no mesmo horário do mesmo profissional
- Relatório do mês
- Demonstração pronta para testar
- Backup e restauração em JSON

## Como rodar

```bash
npm install
npm run dev
```

Abra `http://localhost:5173`.

```bash
npm test
npm run build
```

## Roteiro de teste (celular ou Chrome)

1. Abra o app e toque em **Ver demonstração**.
2. Confira a agenda de hoje (Ana, Carlos, Rafael).
3. Em **Clientes**, busque `lucia` e abra o cadastro.
4. Cadastre um serviço novo em **Mais → Serviços**.
5. Marque um horário em **Agenda → +** e salve.
6. Tente um horário que já está ocupado: deve avisar conflito.
7. Em **Mais**, baixe o backup JSON.

```bash
npm test
```

Os testes automatizados cobrem conflito de horário, busca de cliente, demonstração, backup e data inválida no formulário.

## Uso no Android

1. Abra o endereço do app no Chrome.
2. Menu ⋮ → **Instalar aplicativo** (ou **Adicionar à tela inicial**).
3. O Agenda Buddy aparece junto dos outros apps.

## APK (arquivo de verdade)

Foi gerado um APK **novo** deste projeto: `release/Agenda-Buddy.apk`

Ele é **offline**. **Não puxa** os clientes do Chrome. Quem instalar esse APK cadastra **dentro do APK**.

No celular:

1. Envie o arquivo `Agenda-Buddy.apk` (WhatsApp, Drive ou cabo)
2. Abra o arquivo
3. Se o Android pedir, permita **fontes desconhecidas** / instalar este app
4. Abra o ícone **Agenda Buddy**

Para gerar de novo:

```bash
npm run build:apk
```

