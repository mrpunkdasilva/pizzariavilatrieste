# Diagramas de Implantação (UML)

O **Diagrama de Implantação** mostra onde o código realmente vive quando vai para o ar: máquinas, contêineres Docker, portas TCP, volumes de disco e integrações externas acionadas pelo navegador.

Toda a infraestrutura da **Pizzaria Vila Trieste** está declarada em `web/Dockerfile` e `web/docker-compose.yml`, seguindo uma topologia enxuta, barata de hospedar e fácil de reproduzir em qualquer servidor Linux.

## Topologia de Execução (`web/docker-compose.yml`)

```mermaid
flowchart LR
    subgraph Dispositivos["Dispositivos dos Usuarios"]
        CustomerBrowser["Navegador do Cliente (Mobile / Desktop)"]
        StaffBrowser["Navegador da Loja (KDS / PDV + Impressora Termica 80mm)"]
        BankApp["App Bancario do Cliente (Leitor QR Code Pix)"]
        WhatsApp["WhatsApp Web / App (wa.me)"]
    end

    subgraph Host["Servidor Host Linux / Docker Engine"]
        subgraph DockerNet["Rede Interna Docker Compose"]
            WebNext["Conteiner: vilatrieste-web-next (node:24-alpine - Next.js 15 Standalone server.js - Porta interna 3000)"]
            MongoContainer["Conteiner: vilatrieste-mongodb (mongo:7 - Banco pizzaria_vilatrieste - Porta interna 27017)"]
        end

        MongoVolume[("Volume Docker: mongo_data (/data/db)")]
    end

    CustomerBrowser -->|"HTTP/HTTPS -> Host :3105 -> :3000"| WebNext
    StaffBrowser -->|"HTTP/HTTPS + x-admin-pin -> Host :3105 -> :3000"| WebNext
    CustomerBrowser -->|"Deep link https://wa.me/55..."| WhatsApp
    CustomerBrowser -.->|"Escaneia BR Code Pix ou Copia e Cola"| BankApp

    WebNext -->|"TCP mongodb://mongodb:27017/pizzaria_vilatrieste"| MongoContainer
    MongoContainer -->|"Persistencia em disco"| MongoVolume
```

## Especificação dos Contêineres e Recursos

| Recurso | Nome no `docker-compose.yml` | Imagem / Tecnologia | Mapeamento de Porta | Observações de Segurança e Operação |
|---------|------------------------------|---------------------|---------------------|-------------------------------------|
| **Aplicação Web e API** | `vilatrieste-web-next` (`service: web-next`) | `node:24-alpine` (build multi-stage standalone) | `3105:3000` | Roda com usuário sem privilégios de root (`nextjs`, UID `1001`) executando `node server.js`. Só inicia após o MongoDB passar no `healthcheck`. |
| **Banco de Dados** | `vilatrieste-mongodb` (`service: mongodb`) | `mongo:7` | `127.0.0.1:27022:27017` | Vinculado exclusivamente ao loopback local (`127.0.0.1`) na porta `27022`, impedindo acesso externo direto da internet ao MongoDB. |
| **Armazenamento Persistente** | `mongo_data` | Volume gerenciado pelo Docker | Montado em `/data/db` | Preserva cardápio (`menu_items`), pedidos (`orders`), sequenciador (`counters`) e configurações (`store_settings`) entre reinicializações de contêiner. |

## Build Multi-Stage (`web/Dockerfile`)

Para manter a imagem final leve e segura em produção, o `Dockerfile` utiliza três estágios baseados em `node:24-alpine`:

1. **`deps`**: copia `package.json` e instala dependências com `npm install`.
2. **`builder`**: copia o código-fonte e executa `npm run build`, gerando o pacote otimizado em `.next/standalone` e os ativos estáticos em `.next/static`.
3. **`runner`**: imagem limpa de produção (`NODE_ENV=production`, `PORT=3000`, `HOSTNAME="0.0.0.0"`) contendo apenas `public`, `.next/standalone` e `.next/static`, executada sob o usuário `nextjs`.

## Variáveis de Ambiente em Produção

Configuradas no serviço `web-next` via `.env` e bloco `environment` do `docker-compose.yml`:

```yaml
environment:
  NODE_ENV: production
  MONGODB_URI: mongodb://mongodb:27017/pizzaria_vilatrieste
  ADMIN_PIN: ${ADMIN_PIN:-vilatrieste2026}
```

- **`MONGODB_URI`**: dentro da rede do Docker Compose, o hostname `mongodb` resolve automaticamente para o IP interno do contêiner `vilatrieste-mongodb` na porta `27017`. Caso você conecte uma ferramenta de inspeção local (como MongoDB Compass) a partir da máquina host, utilize `mongodb://127.0.0.1:27022/pizzaria_vilatrieste`.
- **`ADMIN_PIN`**: define a credencial exigida no cabeçalho HTTP `x-admin-pin` para operações administrativas no KDS, PDV e configurações. Em produção, sempre sobrescreva o valor padrão no arquivo `.env`.

## Healthcheck e Ordem de Inicialização

O contêiner `vilatrieste-mongodb` executa a cada `10s` o comando nativo:

```bash
mongosh --quiet --eval "db.adminCommand('ping').ok"
```

Graças à diretiva `depends_on` com `condition: service_healthy`, o contêiner `vilatrieste-web-next` aguarda o banco responder antes de aceitar tráfego na porta `3105`. Ainda assim, se o MongoDB sofrer uma oscilação temporária, `src/lib/db.ts` captura a exceção em `2500ms` e `src/lib/repositories.ts` ativa o modo de contingência em memória para manter a vitrine no ar.
