# ReciclaSpot

Aplicativo móvel desenvolvido em **React Native + Expo** para conectar cidadãos, voluntários e fiscais aos ecopontos oficiais do consórcio municipal.

## Funcionalidades

- **Listagem dinâmica de Ecopontos (`GET /ecopontos`)**: busca por nome/endereço/bairro e filtro por categoria de resíduo (`?material=...`).
- **Detalhes do Ponto de Coleta (`GET /ecopontos/:id`)**: endereço, horário de funcionamento, contato, materiais aceitos e rota direta no Google Maps.
- **Cadastro de Cidadãos e Voluntários (`POST /usuarios`)**: validação de formulário e envio em tempo real para a API REST.
- **Resiliência de Rede**: timeout de 8 segundos via Axios + `AbortController`, Pull-to-Refresh (`RefreshControl`) e tela de erro amigável com opção **"Tentar Novamente"**.
- **Modo Offline e Recursos Nativos**: favoritos persistidos em `AsyncStorage`, geolocalização com `expo-location` e registro fotográfico de descartes com `expo-image-picker`.

## Arquitetura do Projeto

```text
src/
├── app/            # Rotas do Expo Router (_layout, tabs, detalhes/[id], cadastro, login)
├── components/     # Componentes reutilizáveis (EcopontoCard, ErroConexao, MaterialIcones, BotaoSair)
├── constants/      # Cores, configurações da API, materiais e estilos compartilhados
├── hooks/          # Custom hooks (useEcopontos, useLocation, useFavoritos)
├── screens/        # Camada de telas desacoplada das rotas
├── services/       # Cliente Axios (api.ts), serviços POO e armazenamento local
├── types/          # Interfaces e tipos TypeScript
└── utils/          # Funções puras (distância Haversine, horários, validações) e testes Jest
```

## Endpoints da API REST

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/ecopontos` | Lista os ecopontos (suporta filtro `?material=eletronico`) |
| `GET` | `/ecopontos/:id` | Retorna os dados detalhados de um ecoponto |
| `POST` | `/usuarios` | Cadastra um novo cidadão ou voluntário |

Configure a URL do servidor definindo a variável de ambiente `EXPO_PUBLIC_API_URL` (padrão para emulador Android: `http://10.0.2.2:3000`).

## Como Executar

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Inicie o servidor de desenvolvimento Expo:
   ```bash
   npx expo start
   ```
3. Execute os testes unitários e validação TypeScript:
   ```bash
   npm test
   npx tsc --noEmit
   ```

## Build Android (APK)

O perfil `preview` em `eas.json` está configurado para gerar o pacote `.apk`:

```bash
npx eas-cli@latest build -p android --profile preview
```

## Capturas de Tela e Download do APK

- **Capturas de tela**: *Adicione aqui as imagens das telas Home, Detalhes, Cadastro e Erro de Conexão.*
- **Download do APK**: *Adicione aqui o link gerado pelo EAS Build após executar o comando acima.*
