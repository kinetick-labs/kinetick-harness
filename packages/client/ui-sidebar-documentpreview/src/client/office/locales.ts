/** Office preview copy and Host render configuration guidance. */

/** Office preview locale keys. */
export type OfficePreviewKey = keyof typeof en

export const en = {
  title: 'Office document',
  loading: 'Rendering document...',
  retry: 'Retry',
  viewMissingFonts: 'Missing fonts: {count}. Click to view.',
  missingFontsTitle: 'Missing fonts',
  missingFontsDescription: 'These fonts are unavailable for this preview. Text and layout may differ from the original document.',
  missingFontsCount: 'Fonts: {count}',
  closeDetails: 'Close font details',
  unavailable: 'Office previews are unavailable. Enable the document preview service on the computer running Kinetick Harness.',
  invalid: 'This Office file cannot be previewed. It may be damaged, password protected, or have the wrong extension.',
  tooLarge: 'The Office file or converted PDF exceeds the preview size limit. Reduce the file size or adjust the preview configuration.',
  failed: 'Office conversion did not produce a usable PDF. Check the file and try again.',
  timeout: 'Office conversion timed out. Try again.',
  busy: 'Office preview is busy. Try again shortly.',
  changed: 'The file changed while being read. Reopen the preview.',
} satisfies Record<OfficePreviewKey, string>


/** Spanish dictionary, checked against the English keys. */
export const es = {
  title: 'documento de oficina',
  loading: 'Representando documento...',
  retry: 'Reintentar',
  viewMissingFonts: 'Fuentes faltantes: {count}. Haga clic para ver.',
  missingFontsTitle: 'Fuentes faltantes',
  missingFontsDescription: 'Estas fuentes no están disponibles para esta vista previa. El texto y el diseño pueden diferir del documento original.',
  missingFontsCount: 'Fuentes: {count}',
  closeDetails: 'Cerrar detalles de fuente',
  unavailable: 'Las vistas previas de Office no están disponibles. Habilite el servicio de vista previa de documentos en la computadora que ejecuta Kinetick Harness.',
  invalid: 'No se puede obtener una vista previa de este archivo de Office. Puede que esté dañado, protegido con contraseña o que tenga la extensión incorrecta.',
  tooLarge: 'El archivo de Office o el PDF convertido supera el límite de tamaño de vista previa. Reduzca el tamaño del archivo o ajuste la configuración de vista previa.',
  failed: 'La conversión de Office no produjo un PDF utilizable. Verifique el archivo e inténtelo nuevamente.',
  timeout: 'Se agotó el tiempo de espera para la conversión de Office. Intentar otra vez.',
  busy: 'La vista previa de Office está ocupada. Vuelve a intentarlo en breve.',
  changed: 'El archivo cambió mientras se leía. Vuelva a abrir la vista previa.',
} satisfies Record<keyof typeof en, string>

/** French dictionary, checked against the English keys. */
export const fr = {
  title: 'Document de bureau',
  loading: 'Rendu du document...',
  retry: 'Réessayer',
  viewMissingFonts: 'Polices manquantes : {count}. Cliquez pour voir.',
  missingFontsTitle: 'Polices manquantes',
  missingFontsDescription: 'Ces polices ne sont pas disponibles pour cet aperçu. Le texte et la mise en page peuvent différer du document original.',
  missingFontsCount: 'Polices : {count}',
  closeDetails: 'Fermer les détails de la police',
  unavailable: "Les aperçus Office ne sont pas disponibles. Activez le service de prévisualisation des documents sur l'ordinateur exécutant Kinetick Harness.",
  invalid: 'Ce fichier Office ne peut pas être prévisualisé. Il peut être endommagé, protégé par mot de passe ou avoir une extension incorrecte.',
  tooLarge: "Le fichier Office ou le PDF converti dépasse la limite de taille d'aperçu. Réduisez la taille du fichier ou ajustez la configuration de l’aperçu.",
  failed: "La conversion Office n'a pas produit de PDF utilisable. Vérifiez le fichier et réessayez.",
  timeout: 'La conversion du bureau a expiré. Essayer à nouveau.',
  busy: 'L’aperçu Office est occupé. Réessayez sous peu.',
  changed: "Le fichier a changé lors de sa lecture. Rouvrez l'aperçu.",
} satisfies Record<keyof typeof en, string>

/** German dictionary, checked against the English keys. */
export const de = {
  title: 'Office-Dokument',
  loading: 'Dokument wird gerendert...',
  retry: 'Erneut versuchen',
  viewMissingFonts: 'Fehlende Schriftarten: {count}. Klicken Sie zum Anzeigen.',
  missingFontsTitle: 'Fehlende Schriftarten',
  missingFontsDescription: 'Diese Schriftarten sind für diese Vorschau nicht verfügbar. Text und Layout können vom Originaldokument abweichen.',
  missingFontsCount: 'Schriftarten: {count}',
  closeDetails: 'Schriftartdetails schließen',
  unavailable: 'Office-Vorschauen sind nicht verfügbar. Aktivieren Sie den Dokumentvorschaudienst auf dem Computer, auf dem Kinetick Harness ausgeführt wird.',
  invalid: 'Diese Office-Datei kann nicht in der Vorschau angezeigt werden. Möglicherweise ist es beschädigt, passwortgeschützt oder hat die falsche Erweiterung.',
  tooLarge: 'Die Office-Datei oder das konvertierte PDF überschreitet die Größenbeschränkung für die Vorschau. Reduzieren Sie die Dateigröße oder passen Sie die Vorschaukonfiguration an.',
  failed: 'Die Office-Konvertierung ergab kein brauchbares PDF. Überprüfen Sie die Datei und versuchen Sie es erneut.',
  timeout: 'Zeitüberschreitung bei der Office-Konvertierung. Versuchen Sie es erneut.',
  busy: 'Die Office-Vorschau ist beschäftigt. Versuchen Sie es in Kürze noch einmal.',
  changed: 'Die Datei wurde beim Lesen geändert. Öffnen Sie die Vorschau erneut.',
} satisfies Record<keyof typeof en, string>

/** Russian dictionary, checked against the English keys. */
export const ru = {
  title: 'Документ Office',
  loading: 'Отрисовка документа…',
  retry: 'Повторить',
  viewMissingFonts: 'Отсутствующих шрифтов: {count}. Нажмите, чтобы просмотреть.',
  missingFontsTitle: 'Отсутствующие шрифты',
  missingFontsDescription: 'Для этого предпросмотра недоступны следующие шрифты. Текст и оформление могут отличаться от исходного документа.',
  missingFontsCount: 'Шрифтов: {count}',
  closeDetails: 'Закрыть сведения о шрифтах',
  unavailable: 'Предпросмотр Office недоступен. Включите службу предпросмотра документов на компьютере, где запущен Kinetick Harness.',
  invalid: 'Предпросмотр этого файла Office недоступен. Возможно, файл поврежден, защищен паролем или имеет неправильное расширение.',
  tooLarge: 'Размер файла Office или преобразованного PDF-файла превышает ограничение для предпросмотра. Уменьшите размер файла или измените конфигурацию предпросмотра.',
  failed: 'Не удалось преобразовать файл Office в пригодный для использования PDF. Проверьте файл и повторите попытку.',
  timeout: 'Время преобразования файла Office истекло. Попробуйте еще раз.',
  busy: 'Предпросмотр Office занят. Повторите попытку через некоторое время.',
  changed: 'Файл изменился во время чтения. Снова откройте предпросмотр.',
} satisfies Record<keyof typeof en, string>

/** Portuguese dictionary, checked against the English keys. */
export const pt = {
  title: 'Documento de escritório',
  loading: 'Renderizando documento...',
  retry: 'Tentar novamente',
  viewMissingFonts: 'Fontes ausentes: {count}. Clique para visualizar.',
  missingFontsTitle: 'Fontes ausentes',
  missingFontsDescription: 'Essas fontes não estão disponíveis para esta visualização. O texto e o layout podem diferir do documento original.',
  missingFontsCount: 'Fontes: {count}',
  closeDetails: 'Fechar detalhes da fonte',
  unavailable: 'As visualizações do Office não estão disponíveis. Ative o serviço de visualização de documentos no computador que executa Kinetick Harness.',
  invalid: 'Este arquivo do Office não pode ser visualizado. Ele pode estar danificado, protegido por senha ou ter a extensão errada.',
  tooLarge: 'O arquivo Office ou PDF convertido excede o limite de tamanho de visualização. Reduza o tamanho do arquivo ou ajuste a configuração de visualização.',
  failed: 'A conversão do Office não produziu um PDF utilizável. Verifique o arquivo e tente novamente.',
  timeout: 'A conversão do Office expirou. Tente novamente.',
  busy: 'A visualização do Office está ocupada. Tente novamente em breve.',
  changed: 'O arquivo foi alterado durante a leitura. Reabra a visualização.',
} satisfies Record<keyof typeof en, string>
