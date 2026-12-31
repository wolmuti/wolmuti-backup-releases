var e=`Wolmuti Backup enregistre des copies de vos fichiers sur un disque externe, un NAS ou un dossier réseau, et vous permet de les récupérer : un seul document ou tout. Il fonctionne sur Windows, macOS et Linux, en italien, anglais, français, portugais et espagnol.
> Ceci est une version **BETA gratuite** : elle peut contenir des erreurs. Tant qu'elle est en beta, gardez toujours aussi une autre copie de vos données, faite avec un autre outil.
## 1. Installer, ou utiliser sans installer
### Version à installer
- **Windows 10 et 11** : ouvrez le fichier \`x64_setup.exe\` si le processeur est Intel ou AMD, \`arm64_setup.exe\` s'il est ARM. C'est indiqué dans Paramètres de Windows, Système, Informations système. Si « Windows a protégé votre ordinateur » apparaît, appuyez sur Informations complémentaires, puis Exécuter quand même : le programme n'est pas encore signé numériquement.
- **Linux** : \`sudo apt install ./nom-du-fichier.deb\` sur Ubuntu, Debian et Mint ; \`sudo dnf install ./nom-du-fichier.rpm\` sur Fedora. Les fichiers sont \`x64\` pour Intel et AMD, \`arm64\` pour ARM.
- **macOS 11 ou ultérieur**, Apple Silicon et Intel : ouvrez le fichier \`.dmg\` et faites glisser Wolmuti Backup sur Applications, puis ouvrez-le depuis là.
Au premier lancement, macOS peut bloquer le programme, car il n'est pas encore signé numériquement. Essayez de l'ouvrir une fois, puis allez dans Réglages Système, Confidentialité et sécurité, faites défiler vers le bas et appuyez sur **Ouvrir quand même**. C'est nécessaire seulement la première fois.
### Version portable
Elle ne s'installe pas et garde ses données dans le dossier \`Universal Backup - dati\`, à côté du programme. Elle est pratique sur une clé USB.
- **Windows** : extrayez le zip dans un dossier et ouvrez \`Wolmuti Backup portable.exe\`. Laissez ensemble tous les fichiers du dossier.
- **Linux** : rendez le fichier AppImage exécutable (Propriétés, Permissions) et ouvrez-le.
### Si vous aviez Universal Backup
Jusqu'à la version 0.1.0-beta.4, le programme s'appelait Universal Backup. Les paramètres, les mots de passe et les sauvegardes restent où ils sont et les sauvegardes planifiées continuent.
- **Windows et Linux** : installez cette version, le programme portant l'ancien nom est supprimé tout seul.
- **macOS** : après avoir copié Wolmuti Backup dans Applications, fermez l'ancien Universal Backup et mettez-le à la Corbeille.
- **Version portable** : fermez le programme et mettez le nouveau fichier dans le même dossier que l'ancien.
### Autorisation de lire tous les fichiers (Mac)
macOS protège certains dossiers, comme Mail, Messages et Safari. Pour les sauvegarder, ouvrez Réglages Système, Confidentialité et sécurité, **Accès complet au disque** et activez Wolmuti Backup ; s'il n'est pas dans la liste, ajoutez-le avec le bouton +. Dans le programme, un bouton des Paramètres vous y conduit. Sans cette autorisation, la sauvegarde ignore ces dossiers et les indique dans les avertissements. Après une mise à jour du programme, il peut être nécessaire de retirer l'autorisation et de la redonner.
### Premier lancement
Le programme démarre dans la langue de l'ordinateur, si c'est l'une des cinq disponibles, sinon en anglais. Vous pouvez la changer à cet endroit ou dans Paramètres. Lisez et acceptez les conditions de la beta : si elles changent, le programme vous les montre de nouveau.
### Thème clair et sombre
Dans **Paramètres**, **Apparence**, choisissez le thème clair, le sombre ou celui de l'ordinateur.
## 2. Créer une sauvegarde
Appuyez sur **Nouvelle sauvegarde** et remplissez trois parties : que sauvegarder, où et comment, quand.
![Création d'une sauvegarde](lavori/nuovo 1000x1210)
### Que sauvegarder
- **Dossiers et fichiers** : vous choisissez quoi copier et vous pouvez récupérer même un seul fichier. C'est le bon choix pour les documents et les photos.
- **Ordinateur entier** : tous les disques, avec le système, les programmes et les réglages. Il permet de repartir de zéro, même sur un disque neuf.
- **Disques ou partitions** : cochez un ou plusieurs disques entiers, ou seulement les partitions qui vous intéressent.
![Sauvegarde de l'ordinateur entier](lavori/nuovo?origine=computer 1000x690)
Avec **Ordinateur entier**, la case **Exclure les périphériques branchés ensuite** reste active : les clés et les disques que vous brancherez après avoir créé la sauvegarde ne sont pas copiés. Pour en ajouter un, ouvrez Modifier et appuyez sur Inclure. Si vous décochez la case, chaque sauvegarde copie tout ce qu'elle trouve branché. Le disque qui contient les sauvegardes est toujours exclu.
De ces sauvegardes aussi vous pouvez récupérer un seul fichier ou un dossier : voir le chapitre 4.
Sur **Mac**, on sauvegarde des dossiers et des fichiers : pour copier tout ce qui est à vous, ajoutez le dossier de départ, celui qui porte votre nom d'utilisateur. macOS ne permet pas aux programmes de copier et de remettre le disque du système. Les fichiers sont enregistrés avec leurs dates, permissions et liens, mais sans les tags colorés du Finder.
Pour choisir des disques entiers, le programme doit être ouvert en tant qu'administrateur ; ensuite, c'est le service qui exécute les sauvegardes planifiées. Sur Windows, vous pouvez continuer à utiliser l'ordinateur pendant la copie ; sur Linux, pour le disque du système, démarrez depuis l'ISO. La première sauvegarde lit tout le disque, espace libre compris, et peut durer des heures.
### Dossiers et fichiers
Ajoutez des dossiers entiers ou des fichiers seuls. Dans **Exclure**, écrivez ce dont vous n'avez pas besoin, un par ligne : \`*.tmp\` exclut tous les fichiers portant cette extension, \`node_modules\` chaque dossier portant ce nom.
Sur Windows, vous pouvez copier aussi les fichiers ouverts, par exemple l'archive d'Outlook : activez l'option de copie shadow. Elle fonctionne avec le service actif, ou avec le programme ouvert en tant qu'administrateur.
### Où
Si la destination est un NAS ou un dossier réseau, sur Windows indiquez aussi l'utilisateur et le mot de passe : le service en a besoin pour l'atteindre quand personne n'a ouvert de session.
Choisissez un disque différent de celui de l'ordinateur. Mieux encore, deux sauvegardes : une sur un disque que vous gardez débranché et une dans un autre lieu.
### Quel type choisir
- **Complète** : copie tout à chaque fois. Simple, mais prend beaucoup de place.
- **Incrémentielle** : copie seulement ce qui a changé depuis la dernière sauvegarde. C'est la plus rapide et elle convient presque toujours.
- **Différentielle** : copie ce qui a changé depuis la dernière complète. Elle prend plus de place, mais deux sauvegardes suffisent pour restaurer.
La première sauvegarde est toujours complète. Avec « Refaire une complète toutes les », vous décidez après combien de sauvegardes la refaire ; avec « Complètes à garder », combien en conserver. Les plus anciennes sont supprimées avec les sauvegardes qui dépendent d'elles.
### Sauvegardes chiffrées
Avec **Chiffrer la sauvegarde avec un mot de passe**, les données, les noms des fichiers et l'index sont chiffrés (AES-256) avant d'être écrits. Cela se choisit à la création de la sauvegarde.
> Sans le mot de passe, personne ne peut récupérer les données, pas même Wolmuti. Notez-le en dehors de l'ordinateur.
### Sauvegardes immuables
Avec **Sauvegardes immuables**, chaque copie ne peut être ni modifiée ni supprimée pendant les jours que vous choisissez : le programme n'y touche pas et demande au système d'exploitation de verrouiller ses fichiers. C'est une défense de plus contre les erreurs et les virus. Un administrateur de l'ordinateur peut tout de même retirer le verrou, et certains disques (par exemple FAT32 et exFAT) ne le prennent pas en charge : gardez aussi une copie sur un disque débranché.
### Quand
Choisissez à quelle fréquence exécuter la sauvegarde : toutes les quelques minutes (au moins 5), toutes les quelques heures, chaque jour, les jours que vous voulez ou chaque mois. Si l'ordinateur est éteint à cette heure-là, elle démarre dès que possible. Si le disque n'est pas branché, elle réessaie après une heure.
### Le service toujours actif
Quand vous enregistrez la première sauvegarde planifiée, le programme active un **service** qui démarre avec l'ordinateur et exécute les sauvegardes même quand le programme est fermé.
- **Windows** : la demande d'autorisation de Windows apparaît, appuyez sur Oui. Les sauvegardes démarrent même si personne n'a ouvert de session. Windows redemande l'autorisation quand vous modifiez quoi sauvegarder, où ou quelles commandes exécuter : le service exécute seulement ce que vous avez autorisé.
- **Linux** : le service démarre à l'allumage, si le système le permet ; sinon après l'ouverture de session.
- **macOS** : le service démarre quand vous ouvrez votre session. macOS peut afficher l'avis « Éléments en arrière-plan ajoutés » : c'est lui.
- **Version portable** : elle n'a pas de service. Les sauvegardes démarrent tant que le programme reste ouvert, même seulement comme icône.
L'état du service se trouve dans **Paramètres**, où vous pouvez aussi le désactiver.
![Service et fermeture de la fenêtre](impostazioni 1000x760)
### Fermer la fenêtre
Avec la croix, la fenêtre se ferme mais le programme reste actif. Sur Windows, son icône se trouve près de l'heure, en bas à droite (si vous ne la voyez pas, appuyez sur la petite flèche ^) ; sur Mac, dans la barre des menus ; sur Linux, dans le panneau, si votre environnement affiche les icônes. Un clic rouvre la fenêtre ; avec le bouton droit, vous pouvez exécuter une sauvegarde ou quitter. Si vous préférez que la croix ferme vraiment le programme, changez-le dans Paramètres.
## 3. Contrôler les sauvegardes
![La page Accueil](- 1000x700)
**Accueil** dit tout de suite si tout va bien. Les petites barres montrent les dernières sauvegardes : vert réussie, jaune avec avertissements, rouge échouée. Dans **Journal**, vous trouvez le détail de chaque opération.
Si plus de la moitié des fichiers change d'un coup, le programme vous prévient : ce pourrait être un virus qui chiffre les fichiers. Dans ce cas, pendant 30 jours, il ne supprime pas les anciennes sauvegardes.
## 4. Restaurer les fichiers
![Restauration de fichiers seuls](ripristino?archivio=E:%5CBackup%5C{PC}%5C{DOC} 1050x720)
1. Ouvrez **Restauration** et choisissez la sauvegarde, ou appuyez sur **Ouvrir depuis un disque** pour une sauvegarde faite sur un autre ordinateur.
2. À gauche, choisissez la date.
3. Parcourez les dossiers ou cherchez un fichier par son nom, puis cochez ce dont vous avez besoin. Si vous ne cochez rien, vous restaurez tout.
4. Choisissez de remettre les fichiers à leur place ou dans un autre dossier, et que faire s'ils existent déjà. « Garder les deux » est le choix le plus sûr.
5. Appuyez sur **Restaurer**.
### Un fichier d'une sauvegarde de disques
![Un fichier d'une sauvegarde de l'ordinateur entier](ripristino?archivio=E:%5CBackup%5CPC%5CComputer 1050x900 dentro=1)
1. Dans **Restauration**, choisissez la sauvegarde « Ordinateur entier » ou de disques, et la date.
2. Cliquez sur le nom du disque, puis sur la partition, et ouvrez les dossiers comme vous le feriez sur l'ordinateur. Sur Windows, vos fichiers sont en général dans Users, dans le dossier portant votre nom. Vous pouvez aussi chercher un fichier par son nom : la recherche part du dossier ouvert.
3. Cochez les fichiers et les dossiers, appuyez sur **Restaurer** et choisissez où les mettre.
Cela fonctionne avec les disques de Windows (NTFS), de Linux (ext4), les clés et les disques externes (FAT et exFAT), et depuis n'importe quel ordinateur. Les partitions chiffrées (BitLocker, LUKS) et les autres formats ne peuvent pas être parcourus : ils se restaurent en entier. Restent exclus les quelques fichiers que Windows chiffre ou compacte à sa manière, comme certains fichiers du système : le programme les indique dans les avertissements.
### Contrôler une sauvegarde
**Vérifier l'intégrité** relit toute la sauvegarde et contrôle qu'elle n'est pas abîmée.
## 5. Urgence : repartir de zéro
Quand un ordinateur tombe en panne, est volé ou touché par un virus, la page **Urgence** contient ce qu'il faut pour repartir.
![Urgence](disaster 1000x1000)
### Kit d'urgence
Il crée un dossier avec le programme prêt à l'emploi, la fiche de l'ordinateur (disques, réseau, programmes installés) et les instructions. Mettez-le sur une clé USB et gardez-la loin de l'ordinateur. Le mot de passe de la sauvegarde n'est pas dans le kit : conservez-le à part.
### Copie de l'ordinateur entier
Appuyez sur **Créer une sauvegarde de l'ordinateur entier** : c'est une sauvegarde comme les autres, vous pouvez donc la planifier, la chiffrer et la rendre immuable. Pour la restaurer, on démarre l'ordinateur depuis l'ISO.
Sur Windows, vous trouvez aussi, comme alternative, l'image créée avec l'outil de Windows. Elle se restaure depuis son environnement de récupération : Dépannage, Récupération de l'image système.
Sur **Mac**, le système se réinstalle depuis la récupération de macOS : maintenez le bouton d'alimentation, ou Commande-R sur les Mac Intel. Ensuite, ouvrez le kit d'urgence et restaurez vos fichiers.
### ISO amorçable
C'est un système complet avec Wolmuti Backup, qui fonctionne même si l'ordinateur ne démarre plus. Il faut un PC Intel ou AMD à 64 bits.
1. Écrivez le fichier ISO sur une clé d'au moins 2 Go avec Rufus ou balenaEtcher. Le contenu de la clé est effacé.
2. Allumez l'ordinateur et choisissez la clé dans le menu de démarrage (en général F12, F11, F9 ou Échap), puis la langue.
3. Branchez le disque des sauvegardes : dans les fenêtres de choix, vous le trouvez à gauche, dans « Disques ». Pour un NAS, utilisez le bouton « Dossier réseau » dans la barre du bas.
4. **Pour sauvegarder tout l'ordinateur** : nouvelle sauvegarde, « Ordinateur entier ».
5. **Pour le restaurer** : Restauration, Ouvrir depuis un disque, choisissez la date, cochez le disque ou la partition à restaurer et appuyez sur **Effacer et écrire ici** à côté de la destination. Avec plusieurs disques, répétez pour chacun. La destination doit être au moins aussi grande que l'original.
> Écrire une image sur un disque en efface tout le contenu. Vérifiez bien quel disque vous choisissez.
## 6. Cloner un disque
Avec **Cloner un disque**, vous copiez un disque entier sur un autre, même entre deux disques USB, sans passer par une sauvegarde. Cela sert à avoir un disque de réserve prêt à démarrer, ou à passer à un disque neuf. Sur Mac, ce n'est pas disponible.
![Clonage d'un disque](clona 1000x1150 clona=1)
1. Branchez le disque sur lequel créer la copie. Sur Windows, ouvrez le programme en tant qu'administrateur : vous pouvez cloner même le disque de Windows pendant que vous l'utilisez. Pour le disque du système d'un PC Linux, démarrez l'ordinateur depuis l'ISO.
2. Choisissez le disque à copier et celui sur lequel créer la copie. Le second peut être plus petit, si les partitions y tiennent ; s'il est plus grand, l'espace en plus reste libre et vous l'attribuez ensuite avec Gestion des disques.
3. Indiquez comment vous utiliserez la copie : branchée à un port USB, ou montée dans l'ordinateur à la place du disque actuel.
4. Appuyez sur **Effacer et cloner**. À la fin, la copie est relue et comparée à l'original.
> Le contenu du disque sur lequel vous créez la copie est effacé. Vérifiez son nom et sa taille avant de confirmer.
### Démarrer la copie
Allumez l'ordinateur en appuyant sur la touche du menu de démarrage (souvent F12, F11, F9 ou Échap) et choisissez le disque USB. Le premier démarrage peut être plus lent. Mieux vaut un SSD externe : depuis une clé, le système est très lent.
- **Windows** : la copie reçoit ses propres identifiants, l'original peut donc rester branché.
- **Linux, disques chiffrés ou formats que le programme ne connaît pas** : les identifiants restent les mêmes. Débranchez l'original avant de démarrer la copie.
- **BitLocker** : clonez depuis le programme ouvert dans Windows ; la copie ne sera pas chiffrée, vous pourrez réactiver BitLocker ensuite. En clonant depuis l'ISO, le disque reste chiffré et peut ne pas démarrer en USB.
Windows et certains programmes peuvent redemander l'activation, surtout sur un autre ordinateur.
## 7. Notifications par e-mail
![Réglages du serveur de messagerie](impostazioni 1000x620 vai=notifiche)
Écrivez les données du serveur SMTP de votre boîte et appuyez sur **Envoyer un e-mail d'essai** : le programme les enregistre et envoie un message. Les valeurs les plus courantes sont le port 587 avec STARTTLS ou 465 avec SSL/TLS. Avec Gmail et Outlook, il faut un « mot de passe d'application », créé dans les réglages de sécurité du compte.
Les mots de passe que vous écrivez dans le programme sont enregistrés chiffrés.
Pour chaque sauvegarde, choisissez de recevoir l'e-mail toujours, seulement en cas de problème ou jamais.
## 8. Mises à jour
Le programme vérifie s'il existe une nouvelle version et vous le signale en haut. Appuyez sur **Mettre à jour** : il télécharge le paquet, en contrôle la signature, l'installe et redémarre. Avec les paquets .deb et .rpm, la page de téléchargement s'ouvre. Vous pouvez vérifier aussi depuis Paramètres, où vous trouvez **Nouveautés**. La mise à jour n'est pas obligatoire et conserve les paramètres et les sauvegardes. Les versions précédentes restent téléchargeables depuis le site.
### Désinstaller
- **Windows** : Paramètres de Windows, Applications, Applications installées, Wolmuti Backup. Il vous est demandé s'il faut supprimer aussi les données du programme.
- **macOS et Linux** : dans le programme, ouvrez Paramètres, **Désinstaller**, et appuyez sur **Préparer la désinstallation** : le service s'arrête et, si vous voulez, les paramètres et les mots de passe sont supprimés. Ensuite, mettez le programme à la Corbeille, ou utilisez \`sudo apt remove wolmuti-backup\` ou \`sudo dnf remove wolmuti-backup\`.
- **Version portable** : fermez le programme et supprimez son dossier.
Les sauvegardes déjà faites restent où elles sont.
## 9. Confidentialité et assistance
Vos fichiers ne sont jamais envoyés à Wolmuti. À chaque installation ou mise à jour part un message anonyme (version, système, langue, pays configuré), que vous pouvez désactiver dans Paramètres.
Pour les problèmes, les avis ou les idées, utilisez **Assistance** dans le programme, ou écrivez à support@wolmuti.com. Avant l'envoi, vous pouvez appuyer sur **Voir ce que j'envoie** ; le journal des erreurs part seulement si vous cochez la case. Pour un problème de sécurité, mettez « Sécurité » dans l'objet. Dans **Guide et vidéos**, vous trouvez ce manuel, même sans internet. Site : wolmuti.com.
### Marques et composants
Les noms d'autres produits sont cités uniquement pour indiquer la compatibilité et appartiennent à leurs propriétaires respectifs. Wolmuti n'est ni liée à eux ni approuvée par eux.
Le programme utilise des composants d'autres auteurs : la liste avec les licences se trouve dans **Assistance**, **Informations**.
`;export{e as default};