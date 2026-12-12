# Como contribuir com o Stitch

Obrigado pelo interesse! Este guia mostra como rodar o projeto, onde fica cada coisa e como enviar uma mudança.

## 1. Preparar o ambiente

```bash
git clone https://github.com/LopesLuna/Projeto-2.git
cd Projeto-2
python -m venv venv
source venv/bin/activate        # no Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

O site abre em http://127.0.0.1:8000. Localmente o banco é SQLite; em produção (Render) é PostgreSQL.

## 2. Onde fica cada coisa

| Pasta / arquivo | O que tem |
|---|---|
| `core/` | Configurações do Django (`settings.py`, `urls.py`) |
| `stitch/urls.py` | Rotas do site |
| `stitch/views.py` | Lógica de cada página (login, diagnóstico, minha conta, relatórios) |
| `stitch/models.py` | Modelos do banco (`Perfil`, `Relatorio`) |
| `stitch/templates/stitch/` | Páginas HTML; `base.html` é o esqueleto comum e `partials/` guarda pedaços reaproveitados |
| `stitch/static/css/` | Estilos, um arquivo por área (`base.css`, `conta.css`, `questionario.css`...) |
| `stitch/static/js/` | Scripts, um arquivo por funcionalidade |
| `stitch/tests.py` | Testes de unidade e de páginas |
| `stitch/tests_e2e.py` | Testes de sistema com Selenium |
| `.github/workflows/ci-cd.yml` | Pipeline de CI/CD |

## 3. Convenções do projeto

- **Sem estilo inline:** nada de `style="..."` no HTML. Todo CSS vai nos arquivos `.css`.
- **Scripts separados:** JavaScript fica em arquivos `.js` próprios, não dentro do HTML.
- **Sem generic views e sem Django Forms**, conforme a proposta da disciplina.
- **Não apague o trabalho dos colegas:** prefira editar por cima a remover código.

## 4. Fluxo de trabalho

1. Trabalhe na sua branch (cada pessoa tem a sua, com o próprio nome).
2. Antes de commitar, rode os testes:
   ```bash
   python manage.py test stitch.tests
   ```
3. Faça commits pequenos, com mensagens que digam o que mudou.
4. Traga a `main` para a sua branch (`git merge main`), teste de novo e só então leve a sua branch para a `main`.
5. Ao fazer push na `main`, a pipeline roda os testes, verifica os arquivos estáticos (`collectstatic`) e, se tudo passar, publica no Render. Confira o resultado na aba **Actions** do GitHub.

## 5. Encontrou um problema?

Abra uma issue em https://github.com/LopesLuna/Projeto-2/issues descrevendo o que aconteceu, o que esperava e como reproduzir.
