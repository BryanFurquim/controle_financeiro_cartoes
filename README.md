
# Controle Financeiro de Cartões

## 1 - Sobre o projeto

O Controle Financeiro de Cartões é um sistema desenvolvido para auxiliar no gerenciamento de cartões corporativos, permitindo acompanhar despesas, limites disponíveis, utilização dos cartões e histórico de movimentações.

### Principais funcionalidades

- Autenticação de usuários;
- Dashboard com indicadores financeiros;
- Gerenciamento de cartões;
- Cadastro, edição e exclusão de lançamentos;
- Upload e consulta de comprovantes;
- Gerenciamento de categorias;
- Gerenciamento de usuários;
- Controle de retirada e devolução de cartões;
- Histórico de lançamentos e retiradas;
- Filtros de consulta;
- Exportação de relatórios em PDF e extratos em CSV.

## 2 - Tecnologias utilizadas



- Next.js  16.4.6 ;
- React  19.3.0 ;
- TypeScript  5 ;
- Node.js  22 ;
- PHP  8.2 ;
- MySQL  5.7.44 ;
- Apache ;
- PDO MySQL ;
- CSS Modules ;
- Lucide React  1.56.0; 
- Card Validator  10.0.4 ;
- Docker  ;
- Docker Compose ;


## 3 - Pré-requisitos

Para executar o projeto com Docker é necessário :
- Git;
- Docker em execução;
- Docker Compose;
- Acesso às configurações necessárias do banco de dados;
- Disponibilidade da porta 3001 na máquina local;


## 4. Estrutura do projeto

```text
controle_financeiro_cartoes/
├── php/
│   ├── comprovantes/
│   ├── fotosPerfil/
│   ├── Dockerfile
│   ├── buscarCategoria.php
│   ├── buscarLancamento.php
│   ├── buscarUsuario.php
│   ├── cadastrarCartao.php
│   ├── cadastrarCategorias.php
│   ├── cadastrarLancamento.php
│   ├── cadastrarUsuario.php
│   ├── conexao.php
│   ├── controleAcesso.php
│   ├── editarCartao.php
│   ├── editarCategoria.php
│   ├── editarLancamento.php
│   ├── editarUsuario.php
│   ├── excluirCartao.php
│   ├── excluirCategoria.php
│   ├── excluirLancamento.php
│   ├── excluirUsuario.php
│   ├── lembrarAcesso.php
│   ├── listarCartoes.php
│   ├── listarCategorias.php
│   ├── listarLancamentos.php
│   ├── listarRetiradas.php
│   ├── listarUsuarios.php
│   ├── login.php
│   ├── logout.php
│   ├── registrarDevolucao.php
│   ├── registrarRetirada.php
│   ├── salvarFotoPerfil.php
│   └── verificarAcesso.php
├── public/
│   ├── bandeiras/
│   ├── chip.png
│   └── logo.png
├── src/
│   ├── app/
│   ├── components/
│   ├── contexts/
│   ├── lib/
│   ├── styles/
│   ├── types/
│   └── proxy.ts
├── .dockerignore
├── .env.example
├── .gitignore
├── .htaccess
├── AGENTS.md
├── compose.yaml
├── Dockerfile
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── README.md
└── tsconfig.json
```

### Funções dos diretórios


-  `php/`  -  Backend, autenticação  e comunicação com o banco 
-  `php/fotosPerfil/`  -  Armazenamento das fotos de perfil 
-  `php/comprovantes/`  -  Armazenamento dos comprovantes 
-  `public/`  - bandeiras dos cartões, logo e imagem do chip do cartão 
-  `src/app/` -   Páginas e layout padrão
-  `src/components/` -   Componentes reutilizáveis 
-  `src/contexts/` -   Estados, dados e funções reutilizáveis entre os componentes 
-  `src/lib/` -   Funções auxiliares e regras compartilhadas 
-  `src/styles/` -   Estilização das interfaces 
-  `src/types/` -   Definições de tipos 



## 5. Preparação do ambiente

### 5.1. Clonar o repositório
```bash
git clone https://github.com/BryanFurquim/controle_financeiro_cartoes.git
cd controle_financeiro_cartoes
```

### 5.2. Configurar as variáveis de ambiente

Utilizar o arquivo `.env.example` como referência para as configurações de conexão com o banco.

Para executar o ambiente Docker, crie um arquivo chamado `.env.docker` na raiz do projeto.

O arquivo deve conter:

```dotenv
DB_NAME=controle_financeiro_cartoes
DB_PASSWORD=
```

Preencha `DB_PASSWORD` com a senha definida para o banco de dados do ambiente.

O arquivo `.env.docker` não deve ser versionado ou compartilhado publicamente.

### 5.3. Variáveis de ambiente

- `DB_NAME` Nome do banco de dados ;

- `DB_PASSWORD` Senha do banco de dados ; 

As demais variáveis de ambiente são configuradas automaticamente pelo arquivo `compose.yaml`.


## 6. Arquitetura Docker

O ambiente é composto por três serviços:

- 1 - app : Executa o frontend Next.js ;
- 2 - php : Executa o backend PHP utilizando Apache ;
- 3 - db : Executa o banco de dados MySQL ;
---
- Porta de acesso à aplicação: 3001.
- Endereço: http://localhost:3001

## 7. Inicialização dos containers

- Na raiz do projeto, execute:

```bash
docker compose --env-file .env.docker up -d --build
```


- Verifique o estado dos containers:

```bash
docker compose --env-file .env.docker ps
```

Os serviços `app`, `php` e `db` devem estar em execução.

- Na primeira instalação, prossiga com a preparação do banco de dados antes de realizar o login.



## 8. Banco de dados

O projeto utiliza MySQL 5.7.44.

O banco de dados é criado automaticamente durante a primeira inicialização do MySQL com o volume dados_mysql vazio, conforme o nome definido na variável DB_NAME do arquivo .env.docker.

A criação das tabelas deve ser realizada manualmente na primeira instalação.


### 8.1. Acessar o banco de dados

Na raiz do projeto, execute o comando abaixo para acessar o MySQL pelo Docker:

```bash
docker compose --env-file .env.docker exec db mysql -u root -p
```

Informe a senha definida na variável `DB_PASSWORD` do arquivo `.env.docker`.

Selecione o banco de dados:

```sql
USE controle_financeiro_cartoes;
```

Caso tenha definido outro nome na variável `DB_NAME`, utilize o nome correspondente.

Após selecionar o banco de dados, prossiga com a criação das tabelas.


### 8.2. Criação das tabelas

Em uma instalação nova, com o banco de dados vazio, execute os comandos SQL abaixo.

```sql
CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  `setor` varchar(100) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `fotoPerfil` varchar(255) DEFAULT NULL,
  `senha_hash` varchar(255) NOT NULL,
  `data_registro` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `cartoes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `final` char(4) NOT NULL,
  `bandeira` varchar(20) NOT NULL,
  `responsavel` varchar(100) NOT NULL,
  `departamento` varchar(100) DEFAULT NULL,
  `limite` decimal(10,2) NOT NULL,
  `validade` char(5) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `categorias` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `valor` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nome` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `data_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `icone` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'shapes',
  `usuario_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `valor` (`valor`),
  KEY `fk_categorias_usuario` (`usuario_id`),
  CONSTRAINT `fk_categorias_usuario`
    FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lancamentos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cartao_id` int(11) NOT NULL,
  `categoria` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `valor` decimal(10,2) NOT NULL,
  `data_despesa` date NOT NULL,
  `solicitante` varchar(100) NOT NULL,
  `finalidade` varchar(500) DEFAULT NULL,
  `comprovante` varchar(255) DEFAULT NULL,
  `data_registro` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `estabelecimento` varchar(150) NOT NULL,
  `departamento` varchar(100) NOT NULL,
  `usuario_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `cartao_id` (`cartao_id`),
  KEY `fk_lancamentos_usuario` (`usuario_id`),
  KEY `fk_lancamentos_categoria` (`categoria`),
  CONSTRAINT `fk_lancamentos_categoria`
    FOREIGN KEY (`categoria`) REFERENCES `categorias` (`valor`),
  CONSTRAINT `fk_lancamentos_usuario`
    FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `lancamentos_ibfk_1`
    FOREIGN KEY (`cartao_id`) REFERENCES `cartoes` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `retiradas_cartoes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cartao_id` int(11) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `data_retirada` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `data_devolucao` datetime DEFAULT NULL,
  `cartao_em_uso` int(11) GENERATED ALWAYS AS (
    (case when isnull(`data_devolucao`) then `cartao_id` else NULL end)
  ) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `cartao_em_uso` (`cartao_em_uso`),
  KEY `cartao_id` (`cartao_id`),
  KEY `usuario_id` (`usuario_id`),
  CONSTRAINT `retiradas_cartoes_ibfk_1`
    FOREIGN KEY (`cartao_id`) REFERENCES `cartoes` (`id`),
  CONSTRAINT `retiradas_cartoes_ibfk_2`
    FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `acessos_salvos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `usuario_id` int(11) NOT NULL,
  `hash_acesso` char(64) NOT NULL,
  `data_expiracao` datetime NOT NULL,
  `data_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `hash_acesso` (`hash_acesso`),
  KEY `usuario_id` (`usuario_id`),
  CONSTRAINT `acessos_salvos_ibfk_1`
    FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 8.3. Verificação das tabelas

Após executar os comandos SQL,  verifique se as tabelas foram criadas:

```sql
SHOW TABLES;
```

Após verificar as tabelas criadas, saia do MySQL :

```sql
exit ;
```

## 9. Cadastro do primeiro usuário

Como o cadastro de usuários pela interface do sistema exige autenticação, o primeiro usuário deve ser cadastrado diretamente no banco de dados.

### 9.1. Gerar o hash da senha

O sistema utiliza a função `password_hash()` do PHP para armazenar as senhas dos usuários de forma segura.

Acesse o container PHP pelo terminal:

```bash
docker compose --env-file .env.docker exec php bash
```

Execute os comandos abaixo:

```bash
php -r 'echo password_hash("SENHA", PASSWORD_DEFAULT), PHP_EOL;'
```
- substitua SENHA pela senha desejada com pelo menos 8 caracteres e no máximo 72 bytes

- Copie o hash gerado e saia do container : exit


### 9.2. Cadastrar o usuário

Acesse o banco de dados pelo terminal, conforme as instruções da seção 8.1

Execute o comando abaixo, substituindo os valores ilustrativos pelas informações do primeiro usuário e pelo hash gerado anteriormente:

```sql
INSERT INTO usuarios (
    nome,
    setor,
    email,
    senha_hash
) VALUES (
    'Nome do usuario',
    'Setor do usuario',
    'usuario@example.com',
    'HASH_GERADO_PELO_PHP'
);
```

- ***Não insira a senha em texto puro no banco de dados.***

Verifique se o usuário foi cadastrado executando:

```sql
SELECT id, nome, setor, email FROM usuarios;
```

Os demais usuários poderão ser cadastrados pela interface de Administração do sistema após o primeiro login.

## 10. Acessar o sistema

Com os containers em execução, as tabelas criadas e o primeiro usuário cadastrado, acesse:

http://localhost:3001

Realize o login utilizando o e-mail cadastrado e a senha definida anteriormente.

Em uma instalação nova, o sistema não possui cartões, categorias ou lançamentos cadastrados.

Utilize a interface de Administração para cadastrar os cartões e categorias necessários antes de realizar lançamentos.


## 11. Gerenciamento e atualização dos containers

### 11.1. Parar os containers

```bash
docker compose --env-file .env.docker stop
```

Esse comando interrompe os serviços sem remover os containers.

### 11.2. Iniciar os containers existentes

```bash
docker compose --env-file .env.docker start
```

### 11.3. Reiniciar os containers

```bash
docker compose --env-file .env.docker restart
```

### 11.4. Atualizar o projeto

- Atualize os arquivos do projeto:

```bash
git pull
```

- Reconstrua e atualize os serviços:

```bash
docker compose --env-file .env.docker up -d --build
```

Caso a atualização do projeto inclua a instalação, remoção ou atualização de alguma biblioteca do frontend, como o Next.js ou o React, execute também:

```bash
docker compose --env-file .env.docker up -d --no-deps --force-recreate --renew-anon-volumes app
```

Esse comando garante que o frontend utilize as dependências atualizadas da imagem reconstruída, evitando que versões antigas continuem sendo utilizadas pelo Docker.


## 12. Observações importantes

### 12.1. Persistência e backup

O volume `dados_mysql` armazena os registros do banco de dados.

As fotos de perfil e os comprovantes são armazenados separadamente `php/fotosPerfil` e `php/comprovantes`.

Um backup completo dos dados deve considerar tanto o banco quanto esses arquivos.


## 13. Checklist de execução inicial

- [ ] Repositório clonado.
- [ ] Docker disponível e em execução.
- [ ] Arquivo `.env.docker` configurado.
- [ ] Containers construídos e iniciados.
- [ ] Serviço MySQL saudável.
- [ ] Seis tabelas criadas.
- [ ] Primeiro usuário cadastrado.
- [ ] Aplicação acessível em localhost:3001.
- [ ] Login realizado com sucesso.
- [ ] Funcionalidades disponíveis para utilização.
