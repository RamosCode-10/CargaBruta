<p align="center">
  <img src="docs/img/icon.png" width="110" alt="CargaBruta">
</p>

<h1 align="center">CARGABRUTA</h1>

<p align="center">
  App de treino de musculação, visual militar.<br>
  <b>Grátis. Sem anúncios. Sem conta. 100% offline.</b>
</p>

<p align="center">
  <img src="docs/img/1.jpg" width="23%">
  <img src="docs/img/2.jpg" width="23%">
  <img src="docs/img/3.jpg" width="23%">
  <img src="docs/img/4.jpg" width="23%">
</p>

## Baixar

- **Site:** https://ramoscode-10.github.io/CargaBruta/
- **APK direto:** aba [Releases](https://github.com/RamosCode-10/CargaBruta/releases/latest) deste repositório

Requer Android 7 ou mais novo. O app ainda não está na Play Store, então o Android pode avisar na instalação. É normal: permita instalar de fontes desconhecidas para o navegador ou gerenciador de arquivos que você usou.

**Atualizar:** baixe o APK novo e instale por cima, sem desinstalar, para não perder seus dados. Se quiser, faça um backup antes em Perfil > Privacidade e Dados.

**Atualização automática:** no [Obtainium](https://obtainium.imranr.dev/), cole o link deste repositório.

## O que ele faz

- Fichas de treino suas ou prontas (Full Body, ABC e Push/Pull/Legs), com anotação por exercício
- Treino ao vivo com timer de descanso, bip, vibração e aviso mesmo com a tela bloqueada
- Cada série já puxa a última carga que você fez
- Gráficos de evolução, recordes pessoais e histórico de treinos
- Calculadora de 1RM
- Hidratação com meta diária e lembretes de água
- Lembrete de treino nos dias e horário que você escolher
- XP, níveis, patentes (de Recruta a General) e 24 conquistas
- Compartilhar o treino concluído como imagem
- Backup e restauração dos seus dados em JSON

## Privacidade

Não existe servidor nem conta. Todos os dados ficam só no seu celular, e o app não envia nada para lugar nenhum. A aba Contato e Feedback apenas abre o seu aplicativo de e-mail.

## Assinatura

Todo APK publicado é assinado com a mesma chave. Confira o SHA-256 do certificado:

~~~
10a372521c6c5eea9044a0a9c7f1474e4dda8e003e4b4f4433976ad59a8f31f9
~~~

Para conferir: `apksigner verify --print-certs arquivo.apk`

## Feedback

Pelo app, em Perfil > Contato e Feedback, ou abrindo uma [issue](https://github.com/RamosCode-10/CargaBruta/issues).

## Tecnologia

React 19, TypeScript, Vite, Tailwind 4 e Capacitor 8 (Android). Estado com zustand, gráficos com recharts.

## Código

O código está publicado aqui para consulta e transparência. Não há licença de reutilização.
