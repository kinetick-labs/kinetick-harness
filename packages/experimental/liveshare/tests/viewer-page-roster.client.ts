/**
 * Test-only client roster of the assembled viewer page.
 *
 * A served viewer page is the owner's own Web shell with the owner's client plugins; this roster is the
 * subset the viewer page specs need: the wire plugin, the Gateway, remote access, the Session/Workspace controllers,
 * Session status, the menu service, presentation plugins, and the Liveshare `./client` face, which mounts the viewer
 * surfaces when the carrier names a share. Every row is the package's own `/client` face registered as a module-table
 * factory. It must be imported only after {@link prepareViewerRemoteFaces} answered the generated
 * `/remote` faces these plugins import.
 *
 * @module @kinetick-labs/kh-experimental-liveshare/tests/viewer-page-roster
 */

import * as apiGateway from '@kinetick-labs/kh-api-gateway/client'
import * as apiRemoteAccess from '@kinetick-labs/kh-api-remote-access/client'
import * as apiRemotes from '@kinetick-labs/kh-api-remotes/client'
import * as apiSessionController from '@kinetick-labs/kh-api-session-controller/client'
import * as apiWorkspaceController from '@kinetick-labs/kh-api-workspace-controller/client'
import * as clientConnection from '@kinetick-labs/kh-client-connection/client'
import * as clientFileUpload from '@kinetick-labs/kh-client-file-upload/client'
import * as clientLocale from '@kinetick-labs/kh-client-locale/client'
import * as clientModules from '@kinetick-labs/kh-client-modules/client'
import * as clientResources from '@kinetick-labs/kh-client-resources/client'
import * as clientShortcuts from '@kinetick-labs/kh-client-shortcuts/client'
import * as uiAttachment from '@kinetick-labs/kh-client-ui-attachment/client'
import * as uiChat from '@kinetick-labs/kh-client-ui-chat/client'
import * as uiContextMenu from '@kinetick-labs/kh-client-ui-context-menu/client'
import * as uiConversation from '@kinetick-labs/kh-client-ui-conversation/client'
import * as uiDeliverables from '@kinetick-labs/kh-client-ui-deliverables/client'
import * as uiFileDrag from '@kinetick-labs/kh-client-ui-file-drag/client'
import * as uiLayout from '@kinetick-labs/kh-client-ui-layout/client'
import * as uiRenderer from '@kinetick-labs/kh-client-ui-renderer/client'
import * as uiResponsive from '@kinetick-labs/kh-client-ui-responsive/client'
import * as uiSession from '@kinetick-labs/kh-client-ui-session/client'
import * as uiSessionStatus from '@kinetick-labs/kh-client-ui-session-status/client'
import * as uiSettings from '@kinetick-labs/kh-client-ui-settings/client'
import * as uiSidebar from '@kinetick-labs/kh-client-ui-sidebar/client'
import * as uiSidebarRight from '@kinetick-labs/kh-client-ui-sidebar-right/client'
import * as uiTheme from '@kinetick-labs/kh-client-ui-theme/client'
import * as uiTool from '@kinetick-labs/kh-client-ui-tool/client'
import * as uiTrajectory from '@kinetick-labs/kh-client-ui-trajectory/client'
import * as uiWorkspace from '@kinetick-labs/kh-client-ui-workspace/client'
import * as typertRegistry from '@kinetick-labs/kh-typert-registry/client'
import * as liveshare from '../src/client/index.ts'

/** One module-table row: the entry id the Loader creates, and that plugin's client exports. */
export interface ViewerPageRosterRow {
  readonly id: string
  readonly exports: Readonly<Record<string, unknown>>
}

/** Entry id of the module-system bootstrap whose exports the facade hands to the module system. */
export const VIEWER_PAGE_BOOTSTRAP_ID = '@kinetick-labs/kh-client-modules'

/** The viewer page roster; Cordis composes these entries by service injection, so order is irrelevant. */
export const VIEWER_PAGE_ROSTER: readonly ViewerPageRosterRow[] = [
  { id: '@kinetick-labs/kh-typert-registry', exports: typertRegistry },
  { id: '@kinetick-labs/kh-experimental-liveshare', exports: liveshare },
  { id: VIEWER_PAGE_BOOTSTRAP_ID, exports: clientModules },
  { id: '@kinetick-labs/kh-client-connection', exports: clientConnection },
  { id: '@kinetick-labs/kh-api-gateway', exports: apiGateway },
  { id: '@kinetick-labs/kh-api-remote-access', exports: apiRemoteAccess },
  { id: '@kinetick-labs/kh-api-remotes', exports: apiRemotes },
  { id: '@kinetick-labs/kh-api-session-controller', exports: apiSessionController },
  { id: '@kinetick-labs/kh-api-workspace-controller', exports: apiWorkspaceController },
  { id: '@kinetick-labs/kh-client-file-upload', exports: clientFileUpload },
  { id: '@kinetick-labs/kh-client-locale', exports: clientLocale },
  { id: '@kinetick-labs/kh-client-resources', exports: clientResources },
  { id: '@kinetick-labs/kh-client-shortcuts', exports: clientShortcuts },
  { id: '@kinetick-labs/kh-client-ui-renderer', exports: uiRenderer },
  { id: '@kinetick-labs/kh-client-ui-theme', exports: uiTheme },
  { id: '@kinetick-labs/kh-client-ui-settings', exports: uiSettings },
  { id: '@kinetick-labs/kh-client-ui-layout', exports: uiLayout },
  { id: '@kinetick-labs/kh-client-ui-responsive', exports: uiResponsive },
  { id: '@kinetick-labs/kh-client-ui-session', exports: uiSession },
  { id: '@kinetick-labs/kh-client-ui-session-status', exports: uiSessionStatus },
  { id: '@kinetick-labs/kh-client-ui-sidebar', exports: uiSidebar },
  { id: '@kinetick-labs/kh-client-ui-conversation', exports: uiConversation },
  { id: '@kinetick-labs/kh-client-ui-chat', exports: uiChat },
  { id: '@kinetick-labs/kh-client-ui-context-menu', exports: uiContextMenu },
  { id: '@kinetick-labs/kh-client-ui-tool', exports: uiTool },
  { id: '@kinetick-labs/kh-client-ui-attachment', exports: uiAttachment },
  { id: '@kinetick-labs/kh-client-ui-file-drag', exports: uiFileDrag },
  { id: '@kinetick-labs/kh-client-ui-sidebar-right', exports: uiSidebarRight },
  { id: '@kinetick-labs/kh-client-ui-trajectory', exports: uiTrajectory },
  { id: '@kinetick-labs/kh-client-ui-deliverables', exports: uiDeliverables },
  { id: '@kinetick-labs/kh-client-ui-workspace', exports: uiWorkspace },
]
