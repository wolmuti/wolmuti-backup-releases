var e=`O Wolmuti Backup guarda cópias dos seus ficheiros num disco externo, num NAS ou numa pasta de rede, e permite recuperá-los: um único documento ou tudo. Funciona em Windows, macOS e Linux, em italiano, inglês, francês, português e espanhol.
> Esta é uma versão **BETA gratuita**: pode conter erros. Enquanto estiver em beta, tenha sempre também outra cópia dos seus dados, feita com outra ferramenta.
## 1. Instalar ou usar sem instalar
### Versão para instalar
- **Windows 10 e 11**: abra o ficheiro \`x64_setup.exe\` se o processador for Intel ou AMD, \`arm64_setup.exe\` se for ARM. Está indicado em Definições do Windows, Sistema, Acerca de. Se aparecer «O Windows protegeu o seu PC», prima Mais informações e depois Executar mesmo assim: o programa ainda não está assinado digitalmente.
- **Linux**: \`sudo apt install ./nome-do-ficheiro.deb\` no Ubuntu, Debian e Mint; \`sudo dnf install ./nome-do-ficheiro.rpm\` no Fedora. Os ficheiros são \`x64\` para Intel e AMD, \`arm64\` para ARM.
- **macOS 11 ou posterior**, Apple Silicon e Intel: abra o ficheiro \`.dmg\` e arraste o Wolmuti Backup para Aplicações, depois abra-o a partir daí.
No primeiro arranque o macOS pode bloquear o programa, porque ainda não está assinado digitalmente. Tente abri-lo uma vez, depois vá a Definições do Sistema, Privacidade e segurança, desça até ao fim e prima **Abrir mesmo assim**. Só é preciso da primeira vez.
### Versão portátil
Não se instala e guarda os seus dados na pasta \`Universal Backup - dati\`, ao lado do programa. É prática numa pen USB.
- **Windows**: extraia o zip para uma pasta e abra \`Wolmuti Backup portable.exe\`. Mantenha juntos todos os ficheiros da pasta.
- **Linux**: torne executável o ficheiro AppImage (Propriedades, Permissões) e abra-o.
### Se tinha o Universal Backup
Até à versão 0.1.0-beta.4 o programa chamava-se Universal Backup. As definições, as palavras-passe e as cópias ficam onde estão e as cópias agendadas continuam.
- **Windows e Linux**: instale esta versão, o programa com o nome antigo é removido sozinho.
- **macOS**: depois de copiar o Wolmuti Backup para Aplicações, feche o antigo Universal Backup e mova-o para o Lixo.
- **Versão portátil**: feche o programa e ponha o ficheiro novo na mesma pasta do antigo.
### Permissão para ler todos os ficheiros (Mac)
O macOS protege algumas pastas, como Mail, Mensagens e Safari. Para as guardar abra Definições do Sistema, Privacidade e segurança, **Acesso total ao disco** e ative o Wolmuti Backup; se não estiver na lista, adicione-o com o botão +. No programa, em Definições, há um botão que o leva lá. Sem esta permissão a cópia salta essas pastas e indica-as nos avisos. Depois de uma atualização do programa pode ser preciso retirar e voltar a dar a permissão.
### Primeiro arranque
O programa arranca na língua do computador, se for uma das cinco disponíveis, caso contrário em inglês. Pode mudá-la aí ou em Definições. Leia e aceite as condições da beta: se mudarem, o programa volta a mostrá-las.
### Tema claro e escuro
Em **Definições**, **Aspeto**, escolha o tema claro, o escuro ou o do computador.
## 2. Criar uma cópia
Prima **Nova cópia** e preencha três partes: o que guardar, onde e como, quando.
![Criação de uma cópia](lavori/nuovo 1000x1210)
### O que guardar
- **Pastas e ficheiros**: escolhe o que copiar e pode recuperar até um único ficheiro. É a escolha certa para documentos e fotografias.
- **Computador completo**: todos os discos, com sistema, programas e definições. Serve para recomeçar do zero, mesmo num disco novo.
- **Discos ou partições**: assinale um ou mais discos inteiros, ou apenas as partições que lhe interessam.
![Cópia do computador completo](lavori/nuovo?origine=computer 1000x690)
Com **Computador completo** fica ativa a caixa **Excluir os dispositivos ligados depois**: as pens e os discos que ligar depois de criar a cópia não são copiados. Para adicionar um abra Editar e prima Incluir. Se tirar o visto, cada cópia copia tudo o que encontrar ligado. O disco que contém as cópias é sempre excluído.
Também destas cópias pode recuperar um único ficheiro ou uma pasta: veja o capítulo 4.
No **Mac** guardam-se pastas e ficheiros: para copiar tudo o que é seu adicione a pasta pessoal, a que tem o seu nome de utilizador. O macOS não permite aos programas copiar e repor o disco do sistema. Os ficheiros são guardados com datas, permissões e ligações, mas sem as etiquetas coloridas do Finder.
Para escolher discos inteiros o programa tem de ser aberto como administrador; depois as cópias agendadas são executadas pelo serviço. No Windows pode continuar a usar o computador durante a cópia; no Linux, para o disco do sistema, arranque a partir da ISO. A primeira cópia lê todo o disco, incluindo o espaço livre, e pode demorar horas.
### Pastas e ficheiros
Adicione pastas inteiras ou ficheiros individuais. Em **Excluir** escreva o que não precisa, um por linha: \`*.tmp\` exclui todos os ficheiros com essa extensão, \`node_modules\` todas as pastas com esse nome.
No Windows pode copiar também os ficheiros abertos, por exemplo o arquivo do Outlook: ative a opção da cópia sombra. Funciona com o serviço ativo, ou com o programa aberto como administrador.
### Onde
Se o destino for um NAS ou uma pasta de rede, no Windows escreva também o utilizador e a palavra-passe: o serviço precisa deles para lá chegar quando ninguém iniciou sessão.
Escolha um disco diferente do disco do computador. Melhor ainda, duas cópias: uma num disco que mantém desligado e outra noutro local.
### Que tipo escolher
- **Completa**: copia tudo de cada vez. Simples, mas ocupa muito espaço.
- **Incremental**: copia apenas o que mudou desde a última cópia. É a mais rápida e serve quase sempre.
- **Diferencial**: copia o que mudou desde a última completa. Ocupa mais, mas para restaurar bastam duas cópias.
A primeira cópia é sempre completa. Com «Repetir uma completa a cada» decide ao fim de quantas cópias a repetir; com «Completas a conservar» quantas manter. As mais antigas são eliminadas juntamente com as cópias que dependem delas.
### Cópias cifradas
Com **Cifrar a cópia com uma palavra-passe** os dados, os nomes dos ficheiros e o índice são cifrados (AES-256) antes de serem escritos. Escolhe-se ao criar a cópia.
> Sem a palavra-passe ninguém pode recuperar os dados, nem sequer a Wolmuti. Anote-a fora do computador.
### Cópias imutáveis
Com **Cópias imutáveis** cada cópia não pode ser alterada nem eliminada durante os dias que escolher: o programa não lhe toca e pede ao sistema operativo que bloqueie os ficheiros. É uma defesa a mais contra erros e vírus. Um administrador do computador pode ainda assim retirar o bloqueio, e alguns discos (por exemplo FAT32 e exFAT) não o suportam: tenha também uma cópia num disco desligado.
### Quando
Escolha de quanto em quanto tempo executar a cópia: a cada tantos minutos (pelo menos 5), a cada tantas horas, todos os dias, nos dias que quiser ou todos os meses. Se a essa hora o computador estiver desligado, começa logo que possível. Se o disco não estiver ligado, tenta de novo passada uma hora.
### O serviço sempre ativo
Quando guarda a primeira cópia agendada o programa ativa um **serviço** que arranca com o computador e executa as cópias mesmo com o programa fechado.
- **Windows**: aparece o pedido de autorização do Windows, prima Sim. As cópias começam mesmo que ninguém tenha iniciado sessão. O Windows volta a pedir autorização quando altera o que guardar, onde ou que comandos executar: o serviço executa apenas o que autorizou.
- **Linux**: o serviço arranca quando se liga o computador, se o sistema o permitir; caso contrário depois de iniciar sessão.
- **macOS**: o serviço arranca quando inicia sessão. O macOS pode mostrar o aviso «Elementos em segundo plano adicionados»: é ele.
- **Versão portátil**: não tem serviço. As cópias começam enquanto o programa estiver aberto, mesmo só como ícone.
O estado do serviço está em **Definições**, onde também o pode desativar.
![Serviço e fecho da janela](impostazioni 1000x760)
### Fechar a janela
Com o X a janela fecha mas o programa continua ativo. No Windows encontra o ícone junto à hora, em baixo à direita (se não o vir prima a seta ^); no Mac na barra de menus; no Linux no painel, se o seu ambiente mostrar os ícones. Com um clique a janela volta a abrir; com o botão direito pode executar uma cópia ou sair. Se preferir que o X feche mesmo o programa, altere-o em Definições.
## 3. Controlar as cópias
![A página Início](- 1000x700)
O **Início** diz logo se está tudo bem. As barrinhas mostram as últimas cópias: verde concluída, amarelo com avisos, vermelho falhada. Em **Registo** encontra o detalhe de cada operação.
Se mais de metade dos ficheiros mudar de uma só vez o programa avisa-o: pode ser um vírus que cifra os ficheiros. Nesse caso, durante 30 dias não elimina as cópias antigas.
## 4. Restaurar os ficheiros
![Restauro de ficheiros individuais](ripristino?archivio=E:%5CBackup%5C{PC}%5C{DOC} 1050x720)
1. Abra **Restauro** e escolha a cópia, ou prima **Abrir de um disco** para uma cópia feita noutro computador.
2. À esquerda escolha a data.
3. Entre nas pastas ou procure um ficheiro pelo nome, depois assinale o que precisa. Se não assinalar nada, restaura tudo.
4. Escolha se quer repor os ficheiros no seu lugar ou noutra pasta, e o que fazer se já existirem. «Manter os dois» é a escolha mais segura.
5. Prima **Restaurar**.
### Um ficheiro de uma cópia de discos
![Um ficheiro de uma cópia do computador completo](ripristino?archivio=E:%5CBackup%5CPC%5CComputer 1050x900 dentro=1)
1. Em **Restauro** escolha a cópia de «Computador completo» ou de discos, e a data.
2. Clique no nome do disco, depois na partição, e abra as pastas como faria no computador. No Windows os seus ficheiros estão normalmente em Users, na pasta com o seu nome. Também pode procurar um ficheiro pelo nome: a procura começa na pasta aberta.
3. Assinale ficheiros e pastas, prima **Restaurar** e escolha onde os pôr.
Funciona com os discos do Windows (NTFS), do Linux (ext4), pens e discos externos (FAT e exFAT), e a partir de qualquer computador. Não é possível percorrer as partições cifradas (BitLocker, LUKS) nem outros formatos: esses restauram-se por inteiro. Ficam de fora os poucos ficheiros que o Windows cifra ou compacta à sua maneira, como alguns ficheiros do sistema: o programa indica-os nos avisos.
### Controlar uma cópia
**Verificar se está íntegra** relê toda a cópia e controla que não esteja danificada.
## 5. Emergência: recomeçar do zero
Quando um computador se avaria, é roubado ou atingido por um vírus, a página **Emergência** tem o que é preciso para recomeçar.
![Emergência](disaster 1000x1000)
### Kit de emergência
Cria uma pasta com o programa pronto a usar, a ficha do computador (discos, rede, programas instalados) e as instruções. Ponha-a numa pen USB e guarde-a longe do computador. A palavra-passe da cópia não está no kit: guarde-a à parte.
### Cópia do computador completo
Prima **Criar cópia do computador completo**: é uma cópia como as outras, por isso pode ser agendada, cifrada e tornada imutável. Para a restaurar arranca-se o computador a partir da ISO.
No Windows encontra também, em alternativa, a imagem criada com a ferramenta do Windows. Restaura-se a partir do seu ambiente de recuperação: Resolução de problemas, Recuperação da Imagem do Sistema.
No **Mac** o sistema reinstala-se a partir da Recuperação do macOS: mantenha premido o botão de ligar, ou Comando-R nos Mac Intel. Depois abra o kit de emergência e restaure os seus ficheiros.
### ISO de arranque
É um sistema completo com o Wolmuti Backup, que funciona mesmo que o computador já não arranque. É preciso um PC Intel ou AMD de 64 bits.
1. Escreva o ficheiro ISO numa pen de pelo menos 2 GB com o Rufus ou o balenaEtcher. O conteúdo da pen é apagado.
2. Ligue o computador e escolha a pen no menu de arranque (normalmente F12, F11, F9 ou Esc), depois a língua.
3. Ligue o disco das cópias: nas janelas de escolha encontra-o à esquerda, em «Discos». Para um NAS use o botão «Pasta de rede» na barra de baixo.
4. **Para guardar todo o computador**: nova cópia, «Computador completo».
5. **Para o restaurar**: Restauro, Abrir de um disco, escolha a data, assinale o disco ou a partição a restaurar e prima **Apagar e escrever aqui** ao lado do destino. Com vários discos repita para cada um. O destino tem de ser pelo menos tão grande como o original.
> Escrever uma imagem num disco apaga todo o seu conteúdo. Verifique bem que disco escolhe.
## 6. Clonar um disco
Com **Clonar disco** copia um disco inteiro para outro, mesmo entre dois discos USB, sem passar por uma cópia de segurança. Serve para ter um disco de reserva pronto a arrancar, ou para passar para um disco novo. No Mac não está disponível.
![Clonagem de um disco](clona 1000x1150 clona=1)
1. Ligue o disco onde criar a cópia. No Windows abra o programa como administrador: pode clonar até o disco do Windows enquanto o usa. Para o disco do sistema de um PC Linux arranque o computador a partir da ISO.
2. Escolha o disco a copiar e aquele onde criar a cópia. O segundo pode ser mais pequeno, se as partições couberem; se for maior, o espaço a mais fica livre e atribui-o depois com a Gestão de Discos.
3. Indique como vai usar a cópia: ligada a uma porta USB, ou montada dentro do computador no lugar do disco atual.
4. Prima **Apagar e clonar**. No fim a cópia é relida e comparada com o original.
> O conteúdo do disco onde cria a cópia é apagado. Verifique o nome e o tamanho antes de confirmar.
### Arrancar a cópia
Ligue o computador premindo a tecla do menu de arranque (muitas vezes F12, F11, F9 ou Esc) e escolha o disco USB. O primeiro arranque pode ser mais lento. É melhor um SSD externo: a partir de uma pen o sistema é muito lento.
- **Windows**: a cópia recebe identificadores próprios, por isso o original pode continuar ligado.
- **Linux, discos cifrados ou formatos que o programa não conhece**: os identificadores ficam iguais. Desligue o original antes de arrancar a cópia.
- **BitLocker**: clone a partir do programa aberto no Windows; a cópia não ficará cifrada, pode reativar o BitLocker depois. Clonando a partir da ISO o disco continua cifrado e pode não arrancar por USB.
O Windows e alguns programas podem voltar a pedir a ativação, sobretudo noutro computador.
## 7. Avisos por email
![Definições do servidor de correio](impostazioni 1000x620 vai=notifiche)
Escreva os dados do servidor SMTP da sua caixa de correio e prima **Enviar email de teste**: guarda-os e envia uma mensagem. Os valores mais comuns são a porta 587 com STARTTLS ou 465 com SSL/TLS. Com o Gmail e o Outlook é preciso uma «palavra-passe de aplicação», criada nas definições de segurança da conta.
As palavras-passe que escreve no programa são guardadas cifradas.
Para cada cópia escolha se quer receber sempre o email, só em caso de problemas ou nunca.
## 8. Atualizações
O programa verifica se há uma nova versão e avisa-o em cima. Prima **Atualizar agora**: transfere o pacote, verifica a assinatura, instala-o e reinicia. Com os pacotes .deb e .rpm abre-se a página de transferência. Também pode verificar em Definições, onde encontra as **Novidades**. A atualização não é obrigatória e conserva as definições e as cópias. As versões anteriores continuam disponíveis para transferência no site.
### Desinstalar
- **Windows**: Definições do Windows, Aplicações, Aplicações instaladas, Wolmuti Backup. É-lhe perguntado se quer apagar também os dados do programa.
- **macOS e Linux**: no programa abra Definições, **Desinstalar**, e prima **Preparar a desinstalação**: para o serviço e, se quiser, apaga as definições e as palavras-passe. Depois mova o programa para o Lixo, ou use \`sudo apt remove wolmuti-backup\` ou \`sudo dnf remove wolmuti-backup\`.
- **Versão portátil**: feche o programa e apague a sua pasta.
As cópias já feitas ficam onde estão.
## 9. Privacidade e assistência
Os seus ficheiros nunca são enviados à Wolmuti. A cada instalação ou atualização é enviada uma mensagem anónima (versão, sistema, língua, país definido), que pode desativar em Definições.
Para problemas, opiniões ou ideias use **Assistência** no programa, ou escreva para support@wolmuti.com. Antes de enviar pode premir **Ver o que envio**; o registo de erros só segue se assinalar a caixa. Para um problema de segurança ponha «Segurança» no assunto. Em **Guia e vídeos** encontra este manual, mesmo sem internet. Site: wolmuti.com.
### Marcas e componentes
Os nomes de outros produtos são citados apenas para indicar a compatibilidade e pertencem aos respetivos titulares. A Wolmuti não está ligada a eles nem é aprovada por eles.
O programa usa componentes de outros autores: a lista com as licenças está em **Assistência**, **Informações**.
`;export{e as default};