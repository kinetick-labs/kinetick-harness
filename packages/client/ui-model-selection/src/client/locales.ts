/**
 * `model` namespace dictionaries.
 *
 * `trigger.selectAria` intentionally matches `trigger.fallback` but remains a
 * separate key: the visible fallback label and the accessible name of
 * an unset trigger are free to diverge per locale, and folding it into
 * `trigger.aria` would announce the degenerate "Select model, current Select
 * model".
 */


/** The model namespace key union. */
export type ModelKey = keyof typeof en

/** English dictionary, checked complete against the en key set. */
export const en = {
  'provider.account': 'DeepSeek Account',
  'command.label': 'Model',
  'command.description': 'Select the model for this conversation',
  'option.loadError': 'Catalog failed to load: {message}',
  'trigger.fallback': 'Select model',
  'trigger.loading': 'Loading models…',
  'trigger.selectAria': 'Select model',
  'trigger.team': 'Team',
  'trigger.aria': 'Select model, current {model}',
  'trigger.ariaEffort': 'Select model, current {model}, reasoning effort {effort}',
  'menu.aria': 'Model and reasoning effort',
  'menu.model': 'Model',
  'menu.effort': 'Effort',
  'effort.providerDefault': 'Default',
  'status.loading': 'Refreshing model list…',
  'error.action': 'Model operation failed: {message}',
  'error.sessionInUse': 'This session is already in use, possibly by another running KH instance (such as kh web or the desktop app). Quit other running KH instances and try again.',
  'action.reload': 'Reload',
  'warning.groupLoad': '{name} failed to load: {message}',
  'search.placeholder': 'Search models…',
  'search.clear': 'Clear search',
  'search.empty': 'No matching models.',
  'empty.models': 'No models available.',
  'empty.efforts': 'This model provides no reasoning effort levels.',
} satisfies Record<ModelKey, string>


/** Spanish dictionary, checked against the English keys. */
export const es = {
  'provider.account': 'Cuenta DeepSeek',
  'command.label': 'modelo',
  'command.description': 'Selecciona el modelo para esta conversación',
  'option.loadError': 'No se pudo cargar el catálogo: {message}',
  'trigger.fallback': 'Seleccionar modelo',
  'trigger.loading': 'Cargando modelos…',
  'trigger.selectAria': 'Seleccionar modelo',
  'trigger.team': 'Team',
  'trigger.aria': 'Seleccionar modelo, actual {model}',
  'trigger.ariaEffort': 'Seleccionar modelo, {model} actual, esfuerzo de razonamiento {effort}',
  'menu.aria': 'Esfuerzo de modelo y razonamiento.',
  'menu.model': 'modelo',
  'menu.effort': 'Esfuerzo',
  'effort.providerDefault': 'Predeterminado',
  'status.loading': 'Lista de modelos refrescante...',
  'error.action': 'Error en la operación del modelo: {message}',
  'error.sessionInUse': 'Esta sesión ya está en uso, posiblemente por otra instancia de KH en ejecución (como la web kh o la aplicación de escritorio). Salga de otras instancias de KH en ejecución y vuelva a intentarlo.',
  'action.reload': 'recargar',
  'warning.groupLoad': '{name} no pudo cargar: {message}',
  'search.placeholder': 'Buscar modelos…',
  'search.clear': 'Borrar búsqueda',
  'search.empty': 'No hay modelos coincidentes.',
  'empty.models': 'No hay modelos disponibles.',
  'empty.efforts': 'Este modelo no proporciona niveles de esfuerzo de razonamiento.',
} satisfies Record<keyof typeof en, string>

/** French dictionary, checked against the English keys. */
export const fr = {
  'provider.account': 'Compte DeepSeek',
  'command.label': 'Modèle',
  'command.description': 'Sélectionnez le modèle pour cette conversation',
  'option.loadError': 'Échec du chargement du catalogue : {message}',
  'trigger.fallback': 'Sélectionnez le modèle',
  'trigger.loading': 'Chargement des modèles…',
  'trigger.selectAria': 'Sélectionnez le modèle',
  'trigger.team': 'Team',
  'trigger.aria': 'Sélectionnez le modèle, {model} actuel',
  'trigger.ariaEffort': 'Sélectionnez le modèle, {model} actuel, effort de raisonnement {effort}',
  'menu.aria': 'Effort de modélisation et de raisonnement',
  'menu.model': 'Modèle',
  'menu.effort': 'Effort',
  'effort.providerDefault': 'Par défaut',
  'status.loading': 'Liste des modèles actualisée…',
  'error.action': "Échec de l'opération du modèle : {message}",
  'error.sessionInUse': "Cette session est déjà utilisée, éventuellement par une autre instance KH en cours d'exécution (telle que le Web kh ou l'application de bureau). Quittez les autres instances KH en cours d'exécution et réessayez.",
  'action.reload': 'Recharger',
  'warning.groupLoad': 'Échec du chargement de {name} : {message}',
  'search.placeholder': 'Rechercher des modèles…',
  'search.clear': 'Effacer la recherche',
  'search.empty': 'Aucun modèle correspondant.',
  'empty.models': 'Aucun modèle disponible.',
  'empty.efforts': 'Ce modèle ne fournit aucun niveau d’effort de raisonnement.',
} satisfies Record<keyof typeof en, string>

/** German dictionary, checked against the English keys. */
export const de = {
  'provider.account': 'DeepSeek-Konto',
  'command.label': 'Modell',
  'command.description': 'Wählen Sie das Modell für dieses Gespräch aus',
  'option.loadError': 'Katalog konnte nicht geladen werden: {message}',
  'trigger.fallback': 'Modell auswählen',
  'trigger.loading': 'Modelle werden geladen…',
  'trigger.selectAria': 'Modell auswählen',
  'trigger.team': 'Team',
  'trigger.aria': 'Modell auswählen, aktuell {model}',
  'trigger.ariaEffort': 'Modell auswählen, aktuell {model}, Argumentationsaufwand {effort}',
  'menu.aria': 'Modell- und Argumentationsaufwand',
  'menu.model': 'Modell',
  'menu.effort': 'Aufwand',
  'effort.providerDefault': 'Standard',
  'status.loading': 'Erfrischende Modellliste…',
  'error.action': 'Modellvorgang fehlgeschlagen: {message}',
  'error.sessionInUse': 'Diese Sitzung wird bereits verwendet, möglicherweise von einer anderen laufenden KH-Instanz (z. B. kh Web oder der Desktop-App). Beenden Sie andere laufende KH-Instanzen und versuchen Sie es erneut.',
  'action.reload': 'Neu laden',
  'warning.groupLoad': '{name} konnte nicht geladen werden: {message}',
  'search.placeholder': 'Modelle suchen…',
  'search.clear': 'Suche löschen',
  'search.empty': 'Keine passenden Modelle.',
  'empty.models': 'Keine Modelle verfügbar.',
  'empty.efforts': 'Dieses Modell liefert keine Argumentationsaufwandsstufen.',
} satisfies Record<keyof typeof en, string>

/** Russian dictionary, checked against the English keys. */
export const ru = {
  'provider.account': 'Аккаунт DeepSeek',
  'command.label': 'Модель',
  'command.description': 'Выбрать модель для этого диалога',
  'option.loadError': 'Не удалось загрузить каталог: {message}',
  'trigger.fallback': 'Выберите модель',
  'trigger.loading': 'Загрузка моделей…',
  'trigger.selectAria': 'Выберите модель',
  'trigger.team': 'Team',
  'trigger.aria': 'Выбрать модель, текущая: {model}',
  'trigger.ariaEffort': 'Выбрать модель, текущая: {model}, уровень рассуждений: {effort}',
  'menu.aria': 'Модель и уровень рассуждений',
  'menu.model': 'Модель',
  'menu.effort': 'Рассуждения',
  'effort.providerDefault': 'По умолчанию',
  'status.loading': 'Обновление списка моделей…',
  'error.action': 'Не удалось выполнить операцию с моделью: {message}',
  'error.sessionInUse': 'Эта сессия уже используется, возможно, другим работающим экземпляром KH (например, kh web или настольным приложением). Закройте другие работающие экземпляры KH и повторите попытку.',
  'action.reload': 'Обновить',
  'warning.groupLoad': '{name} не удалось загрузить: {message}',
  'search.placeholder': 'Поиск моделей…',
  'search.clear': 'Очистить поиск',
  'search.empty': 'Нет подходящих моделей.',
  'empty.models': 'Нет доступных моделей.',
  'empty.efforts': 'У этой модели нет уровней рассуждений.',
} satisfies Record<keyof typeof en, string>

/** Portuguese dictionary, checked against the English keys. */
export const pt = {
  'provider.account': 'DeepSeek Conta',
  'command.label': 'Modelo',
  'command.description': 'Selecione o modelo para esta conversa',
  'option.loadError': 'Falha ao carregar o catálogo: {message}',
  'trigger.fallback': 'Selecione o modelo',
  'trigger.loading': 'Carregando modelos…',
  'trigger.selectAria': 'Selecione o modelo',
  'trigger.team': 'Team',
  'trigger.aria': 'Selecione o modelo, atual {model}',
  'trigger.ariaEffort': 'Selecione modelo, atual {model}, esforço de raciocínio {effort}',
  'menu.aria': 'Modelo e esforço de raciocínio',
  'menu.model': 'Modelo',
  'menu.effort': 'Esforço',
  'effort.providerDefault': 'Padrão',
  'status.loading': 'Atualizando lista de modelos…',
  'error.action': 'Falha na operação do modelo: {message}',
  'error.sessionInUse': 'Esta sessão já está em uso, possivelmente por outra instância KH em execução (como kh web ou aplicativo de desktop). Saia de outras instâncias KH em execução e tente novamente.',
  'action.reload': 'Recarregar',
  'warning.groupLoad': '{name} falhou ao carregar: {message}',
  'search.placeholder': 'Pesquisar modelos…',
  'search.clear': 'Limpar pesquisa',
  'search.empty': 'Não há modelos correspondentes.',
  'empty.models': 'Nenhum modelo disponível.',
  'empty.efforts': 'Este modelo não fornece níveis de esforço de raciocínio.',
} satisfies Record<keyof typeof en, string>
