# Stitch

## 👉 [Clique aqui para acessar a vitrine do site](https://lopesluna.github.io/Projeto-2/)

Ou acesse o [site completo](https://projeto-2-tarefas.onrender.com), com conta, diagnóstico e relatórios (pode levar até um minuto para abrir na primeira visita).

Plataforma de diagnóstico e conscientização ESG (*Environmental, Social, and Governance*) para pequenas e médias empresas (PMEs) do setor têxtil.

---

## Sobre o Projeto

Muitas PMEs têxteis já adotam ações sustentáveis no dia a dia, mas encontram barreiras para estruturar, mensurar ou reconhecer o valor dessas práticas. O **Stitch** resolve esse problema por meio de uma simulação interativa baseada em dados reais do setor, com fontes credibilizadas e verídicas.

A ferramenta avalia a empresa em quatro eixos principais:

1. **Impacto Ambiental**
2. **Condições Trabalhistas**
3. **Governança e Transparência**
4. **Reputação e Retorno Financeiro**

Ao final, a plataforma indica os pontos fortes do negócio e as oportunidades de evolução.

---

## Problema e Oportunidade

- **Falta de clareza:** Dificuldade em identificar e formalizar ações ESG já executadas na rotina.
- **Percepção de custo:** Visão do ESG como despesa, e não como gerador de eficiência e novos negócios.
- **Risco de reputação e mercado:** Aumento das exigências da cadeia de suprimentos em relação a resíduos e trabalho decente.
- **Rastreabilidade:** Dificuldade de demonstrar transparência para clientes, investidores e parceiros.

---

## Objetivos

- [x] Traduzir conceitos ESG para a realidade prática da confecção têxtil.
- [x] Mapear e pontuar ações sustentáveis já realizadas pelas PMEs.
- [x] Apresentar diagnósticos fundamentados em estatísticas e relatórios consolidados do setor.
- [x] Conectar a conformidade ESG a ganhos de mercado, crédito e reputação.

---

## Stack Tecnológica

- **Backend:** Python, JavaScript, Aplicação Django
- **Banco de Dados:** PostgreSQL (produção via Render) / SQLite (desenvolvimento local)
- **Frontend:** HTML, CSS
- **Hospedagem:** Render
- **Gestão do Projeto:** Jira, GitHub Issues
- **Prototipação:** Figma, FigJam

---

## Entregas e Histórico

### Entrega 01
- [Relatório de Análise de Competidores](https://github.com/LopesLuna/Projeto-2/blob/main/Relat%C3%B3rio_de_An%C3%A1lise_de_Competidores.md) 

---

### Entrega 02

**Status da Infraestrutura:**
- Estrutura base em Django (Home, Equipe e Fale Conosco).
- Migração de banco de dados concluída (SQLite | PostgreSQL).

**Links:**
- [Site online](https://projeto-2-tarefas.onrender.com)
- [Screencast do sistema #1](https://youtu.be/3Cm4KoyMyjQ)
- [Screencast da aplicação em Django #2](https://youtu.be/5OAqTvpYoJA)
- [GitHub Issues](https://github.com/LopesLuna/Projeto-2/issues)
- [Infraestrutura e deploy](infraestrutura_render.md)

**Quadro da Sprint 02:**

![Quadro da Sprint 02](docs/sprint02.png)

**Issues:**

![Issues no GitHub](docs/issues.png)

---

### Entrega 03

**Histórias de Usuário:**
- [Documentação completa das Histórias](https://github.com/LopesLuna/Projeto-2/blob/main/docs/historias.md)

**Histórias contempladas nesta etapa:**
- **H01:** Apresentação clara e objetiva sobre a proposta de valor do Stitch.
- **H02:** Diagnóstico comparativo da posição ESG do negócio no setor.
- **H05:** Demonstração prática do retorno sobre investimento em práticas sustentáveis.

**Acompanhamento:**
- [Quadro do Jira](https://fdsmari.atlassian.net/jira/software/projects/FRAG/boards/2?filter=&groupBy=none)
- [Screencast #3](https://youtu.be/ToFv0Hx3jq8) | [Screencast #4](https://youtu.be/422gJdXnZ8Y)

**Backlog:**

![Backlog das histórias](docs/historias.png)

**Quadro da Sprint 03:**

![Quadro da Sprint 03](docs/sprint03.png)

**Issues:**

![Issues no GitHub](docs/issues03.png)

---

### Entrega 04

**Status da infraestrutura:**
- Testes de sistema (E2E) com Selenium ([`stitch/tests_e2e.py`](stitch/tests_e2e.py)).
- Integração e deploy contínuos ([`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml)): a cada push na `main`, a pipeline roda os testes e, se passarem, faz o deploy no Render.

**Histórias implementadas:**

| História | Como | Quero | Para |
|---|---|---|---|
| **H03** — Histórico de relatórios e comparação temporal | dono de empresa que já aplica práticas ESG | comparar os dados antigos da minha empresa com os recentes | saber onde melhorar e guardar meu histórico |
| **H06** — Relatório ESG para apresentação ao banco | dono de empresa | baixar o relatório do diagnóstico em PDF | apresentar a situação ESG da empresa |
| **H08** — Criar conta para usar o diagnóstico com dados reais | dono de empresa | criar uma conta | usar o diagnóstico com os dados da minha empresa e guardar os relatórios |

**Acompanhamento:**
- [Quadro do Jira](https://fdsmari.atlassian.net/jira/software/projects/FRAG/boards/2?filter=&groupBy=none)
- [Screencast #5](https://youtu.be/Oorc_vXUeJ4?si=SLVnoFFFr9VPlo6g)
- [Screencast dos testes E2E com Selenium](COLE-O-LINK-AQUI)
- [Screencast da pipeline de CI/CD](COLE-O-LINK-AQUI)
- [Screencast da explicação do código](COLE-O-LINK-AQUI)
- [Como contribuir](CONTRIBUTING.md)

**Quadro da Sprint 04:**

![Quadro da Sprint 04](docs/sprint04.png)

---

## Como rodar o projeto

Pré-requisito: Python 3 instalado.

```bash
git clone https://github.com/LopesLuna/Projeto-2.git
cd Projeto-2
python -m venv venv
source venv/bin/activate        # no Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Depois, abra http://127.0.0.1:8000 no navegador.

**Testes:**

```bash
python manage.py test stitch.tests        # testes de unidade e de páginas
python manage.py test stitch.tests_e2e    # testes de sistema (precisa do Google Chrome)
```

---

## Equipe

### Ciência da Computação

| Nome | E-mail |
|---|---|
| Cauê Juvino | `ceja@cesar.school` |
| João Bezerra | `jbbn@cesar.school` |
| Jose Ernesto | `jetd@cesar.school` |
| Luiz Carlos | `lcmpc@cesar.school` |
| Mariana Luna | `maall@cesar.school` |
| Matheus Costa | `mplc@cesar.school` |
| Pedro Correia | `pca2@cesar.school` |
| Rodrigo Fernandes | `rfvb@cesar.school` |

### Design

| Nome | E-mail |
|---|---|
| Henri Kleiner | `hkk@cesar.school` |
| Lis Bettini | `lpbm@cesar.school` |
| Olívia Nóbrega | `onb@cesar.school` |
| Elis Melo | `easmm@cesar.school` |
| Guilherme Quintas | `gqs@cesar.school` |
| Matheus Enrico | `mevsr@cesar.school` |
