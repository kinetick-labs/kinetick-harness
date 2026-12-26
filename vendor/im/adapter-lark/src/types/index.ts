/** Retained Feishu OpenAPI declarations from satori@662c3daff128b4b610ebbc393bac388679e60010. */
export * from './auth.ts'
export * from './im.ts'
export * from './contact.ts'


export interface AppFeedNotify {
  /** YesNoCloseNotifications */
  close_notify?: boolean
  /** Custom voice broadcast TextContent */
  custom_sound_text?: string
  /** YesNo broadcast custom voice */
  with_custom_sound?: boolean
}

export interface AvatarInfo {
  /** 72*72 pixel avatar link */
  avatar_72?: string
  /** 240*240px avatar URL */
  avatar_240?: string
  /** 640*640px avatar URL */
  avatar_640?: string
  /** Original Avatar URL */
  avatar_origin?: string
}

export interface BatchMessageReadUser {
  //** Number of readers */
  read_count: string
  /** Total number of people */
  total_count: string
}

export interface BatchMessageRecallProgress {
  //** This batch of MessageYesNo has been revoked */
  recall?: boolean
  /** Number of successfully revoked Messages */
  recall_count?: number
}

export interface BatchMessageSendProgress {
  /** Number of valid user IDs in batch request (including invisible bots and users) */
  valid_user_ids_count?: number
  /** Number of successfully sent messages to User */
  success_user_ids_count?: number
  //** Number of users who read the message */
  read_user_ids_count?: number
}

export interface ChatMenuItem {
  /** Menu Type */
  action_type: 'NONE' | 'REDIRECT_LINK'
  /** Redirect link */
  redirect_link?: ChatMenuItemRedirectLink
  /** image_key */
  image_key?: string
  /** Name */
  name: string
  /**
   * Internationalized names: Primary menu names must be 1-8 chars, secondary menu names must be 1-24 chars.
   * **Note:**
   * 1Chinese=2English=2OtherLanguage character=2Character
   */
  i18n_names?: I18nNames
}

export interface ChatMenuItemRedirectLink {
  common_url?: string
  ios_url?: string
  android_url?: string
  pc_url?: string
  web_url?: string
}

export interface ChatMenuSecondLevel {
  /** Level Tue menu information */
  chat_menu_item?: ChatMenuItem
}

export interface ChatMenuTopLevel {
  /** Mon-level menu information */
  chat_menu_item: ChatMenuItem
  /** Tue-level dishes in one list */
  children?: ChatMenuSecondLevel[]
}

export interface ChatMenuTree {
  //** Mon-level dishes in one list */
  chat_menu_top_levels: ChatMenuTopLevel[]
}

export interface ChatTab {
  /** TabName */
  tab_name?: string
  /** TabType */
  tab_type: 'message' | 'doc_list' | 'doc' | 'pin' | 'meeting_minute' | 'chat_announcement' | 'url' | 'file' | 'files_resources' | 'images_videos' | 'task'
  /** TabContent */
  tab_content?: ChatTabContent
  /** Tab configuration */
  tab_config?: ChatTabConfig
}

export interface ChatTabConfig {
  /** Group Tab Icon */
  icon_key?: string
  /** Group tabYesNoApp Embedded Open */
  is_built_in?: boolean
}

export interface ChatTabContent {
  /** URLType */
  url?: string
  /** Doc link */
  doc?: string
  /** Meeting minutes */
  meeting_minute?: string
  /** Task */
  task?: string
}

export interface ChatTopNotice {
  /** Pinned type */
  action_type?: '1' | '2'
  /** MessageID */
  message_id?: string
}

export interface Contact {
  contact_type?: 1 | 2 | 3
  /** Contact Name */
  contact_name?: string
}

export interface CreateTag {
  /** LabelsType */
  tag_type: 'tenant'
  /** LabelsDefaultName */
  name: string
  /** Collection of i18nLabelsName */
  i18n_names?: TagI18nName[]
}

export interface CreateTagFailReason {
  /** NameRepeat’s Labels id */
  duplicate_id?: string
}

export interface CustomAttr {
  /** Custom field id */
  id: string
  /** Custom field Type */
  type: string
  /** Options definition, when type is ENUMERATION or PICTURE_ENUM this item has Value, column lists all available Options */
  options?: CustomAttrOptions
  /** Multilingual Name */
  i18n_name?: I18nContent[]
}

export interface CustomAttrGenericUser {
  /** Userid */
  id: string
  /** UserType 1 User 2 Bot 11 Mail */
  type: number
}

export interface CustomAttrOption {
  /** Enum TypeOptionsId */
  id: string
  /** Enum OptionsValue */
  value: string
  /** Name */
  name?: string
}

export interface CustomAttrOptions {
  /** DefaultOptionsid */
  default_option_id?: string
  /** OptionsType */
  option_type: 'TEXT' | 'PICTURE'
  /** Options column table */
  options: CustomAttrOption[]
}

export interface Department {
  /** Department Name */
  name: string
  /** Internationalized department Name */
  i18n_name?: DepartmentI18nName
  /** Parent department ID */
  parent_department_id: string
  /** Custom department ID of this department */
  department_id?: string
  /** Department’s open_id */
  open_department_id?: string
  /** Department head UserID */
  leader_user_id?: string
  /** Department group ID */
  chat_id?: string
  /** Department’s Sort by */
  order?: string
  /** Department UnitCustomIDcolumn table, currently only supports Mon */
  unit_ids?: string[]
  /** Number of Users under the Department */
  member_count?: number
  /** Department Status */
  status?: DepartmentStatus
  /** Department Owner */
  leaders?: DepartmentLeader[]
  /** Department group employee type restriction */
  group_chat_employee_types?: number[]
  /** Department HRBP */
  department_hrbps?: string[]
  /** Number of primary Users under the department */
  primary_member_count?: number
}

export interface DepartmentI18nName {
  /** Department Chinese name */
  zh_cn?: string
  /** Department’s Chinese name */
  ja_jp?: string
  /** Department’s English name */
  en_us?: string
}

export interface DepartmentLeader {
  /** OwnerType */
  leaderType: 1 | 2
  /** OwnerID */
  leaderID: string
}

export interface DepartmentStatus {
  /** YesNo deleted */
  is_deleted?: boolean
}

export type EeKunlunCommonI18nI18nText = Record<EeKunlunCommonI18nLanguageCode, string>

export type EeKunlunCommonI18nLanguageCode = string

export interface Emoji {
  /** emojiType */
  emoji_type: string
}

export interface EmployeeTypeEnum {
  /** Enum Value ID */
  enum_id?: string
  /** Enum Value */
  enum_value?: string
  /** Enum Content */
  content: string
  /** Type */
  enum_type: 1 | 2
  /** Type */
  enum_status: 1 | 2
  /** i18n definition */
  i18n_content?: I18nContent[]
}

export interface FailedReason {
  /** Error codes */
  error_code?: number
  /** Error message */
  error_message?: string
  /** Userid */
  user_id?: string
}

export interface File {
  /** Attachments Token */
  token?: string
  /** File name */
  name?: string
  /** ViewType: Card View (default) or Preview View */
  view_type?: 1 | 2
}

export interface FollowUp {
  /** Content */
  content: string
  /** Multilingual content */
  i18n_contents?: I18nContent[]
}

export interface FunctionalRoleMember {
  /** Member ID */
  user_id?: string
  /** Type for Manage scope */
  scope_type?: 'All' | 'Part' | 'None'
  /** Indicates the management scope of Role members, when scope_type is 'specified range', this Value is returned */
  department_ids?: string[]
}

export interface FunctionalRoleMemberResult {
  /** UserID */
  user_id: string
  /** Member processing Result */
  reason: 1 | 2 | 3 | 4 | 5 | 6
}

export interface Group {
  /** User group ID */
  id: string
  /** User group name */
  name: string
  /** User group Description */
  description?: string
  /** Number of MediumUser members in the User group */
  member_user_count?: number
  /** Number of Medium department members in the User group */
  member_department_count?: number
  /** User group type */
  type?: 1 | 2
}

export interface I18nContent {
  //** Language */
  locale?: string
  /** i18nContent */
  value?: string
}

export interface I18nNames {
  /** Chinese name */
  zh_cn?: string
  /** English name */
  en_us?: string
  /** English name */
  ja_jp?: string
}

export interface Image {
  /** Width, unit px */
  width?: number
  /** Height, Unit px */
  height?: number
  /** Image Token */
  token?: string
  /** Alignment */
  align?: 1 | 2 | 3
}

export interface JobFamily {
  /** Sequence columnName. 1-100 characters, supports Medium, English, and symbols */
  name?: string
  /** Sequence columnDescription, Description sequence columnDetails information */
  description?: string
  /** Parent sequence column ID. Must match the value in the sequence column ID table of the tenant, corresponding to a unique sequence column name. */
  parent_job_family_id?: string
  /** YesNoEnable */
  status?: boolean
  /** Multilingual Order Column Name */
  i18n_name?: I18nContent[]
  /** Multilingual description */
  i18n_description?: I18nContent[]
  /** Rank Sequence Column ID */
  job_family_id?: string
}

export interface JobLevel {
  /** Rank Name */
  name?: string
  /** Rank Description */
  description?: string
  /** Rank Sort by. You can fill in a natural number value between 100-100000, SYSTEM will sort from small to large based on the value. If this field is not filled, it will be added to the end of the current rank column table by default (maximum value) */
  order?: number
  /** YesNoEnable */
  status?: boolean
  /** Rank ID */
  job_level_id?: string
  /** Multilingual Name */
  i18n_name?: I18nContent[]
  /** Multilingual description */
  i18n_description?: I18nContent[]
}

export interface JobTitle {
  /** Position ID */
  job_title_id?: string
  /** Position Name. 1-100 characters, supports Chinese, English and symbols */
  name?: string
  /** Multilingual Job Title */
  i18n_name?: I18nContent[]
  /** YesNoEnable */
  status?: boolean
}

export interface ListChat {
  /** Group ID */
  chat_id?: string
  /** Group avatar URL */
  avatar?: string
  /** Group Name */
  name?: string
  /** Group description */
  description?: string
  /** Group Owner ID */
  owner_id?: string
  /** Group Owner ID Type */
  owner_id_type?: string
  /** YesNoYes external group */
  external?: boolean
  /** tenant key */
  tenant_key?: string
  /** Group status */
  chat_status?: 'normal' | 'dissolved' | 'dissolved_save'
}

export interface ListMember {
  /** member idType */
  member_id_type?: string
  /** member id */
  member_id?: string
  /** Name */
  name?: string
  /** tenant key */
  tenant_key?: string
}

export interface ListModerator {
  /** Speakable User ID Type */
  user_id_type?: string
  /** User ID with Speaking Permission */
  user_id?: string
  /** tenant key */
  tenant_key?: string
}

export interface Member {
  /** Knowledge base collaborator ID type */
  member_type: string
  /** Knowledge base collaborator ID */
  member_id: string
  /** Knowledge base collaborator role */
  member_role: string
  /** Knowledge base collaborator type */
  type?: 'user' | 'chat' | 'department'
}

export interface Memberlist {
  /** Member ID */
  member_id: string
  /** Type of User group members, currently takes 'user' as Value. Will support 'department' in the future */
  member_type: string
  /** Member ID category, only valid for ArgumentsMedium request */
  member_id_type?: string
}

export interface MemberResult {
  /** Member ID */
  member_id: string
  /** Response code for Result, 0 indicates success */
  code: number
}

export interface Mention {
  /** mention key */
  key: string
  /** User or Bot’s id, id Type must match id_type */
  id: string
  /** idType, including open_id, user_id, union_id or app_id */
  id_type: string
  /** Name of the mentioned user */
  name: string
  /** tenant key */
  tenant_key?: string
}

export interface Message {
  /** Messageid open_message_id */
  message_id?: string
  /** Root Message ID open_message_id */
  root_id?: string
  /** The ID of the parent message open_message_id */
  parent_id?: string
  /** The topic ID that the Message belongs to */
  thread_id?: string
  /** MessageType such as text, post, card, image, etc. */
  msg_type?: string
  /** Message generation timestamp (ms) */
  create_time?: string
  /** Message updated timestamp */
  update_time?: string
  /** MessageYesNo was recalled */
  deleted?: boolean
  /** Whether the message has been updated */
  updated?: boolean
  /** Belonging group */
  chat_id?: string
  /** Sender. Can be User or Application */
  sender?: Sender
  /** MessageContent, JSON structure */
  body?: MessageBody
  /** Mentioned user or application ID */
  mentions?: Mention[]
  /** MergeMessage’s MonLevelMessage ID open_message_id */
  upper_message_id?: string
}

export interface MessageBody {
  /** MessagejsonContent */
  content: string
}

export interface MessageReaction {
  /** Resource ID of the reaction */
  reaction_id?: string
  /** The user who performed the Addreaction action */
  operator?: Operator
  /** Unix timestamp of the reaction action (Unit: ms) */
  action_time?: string
  /** Resource Type of the reaction */
  reaction_type?: Emoji
}

export interface Object {
  /** Object ID */
  id?: number
  /** Object API Name */
  api_name?: string
  /** Object Name */
  label?: EeKunlunCommonI18nI18nText
  /** Object Configuration */
  settings?: ObjectSettings
}

export interface ObjectSearchLayout {
  /** Display fields */
  display_fields?: string[]
}

export interface ObjectSettings {
  /** Display Name */
  display_name?: string
  /** AllowSearch field */
  allow_search_fields?: string[]
  /** Display fields */
  search_layout?: ObjectSearchLayout
}

export interface OpenAppFeedCard {
  /** Business ID */
  biz_id?: string
  /** Main title */
  title?: string
  /** Avatar key */
  avatar_key?: string
  /** Preview information */
  preview?: string
  /** StatusLabels */
  status_label?: OpenFeedStatusLabel
  /** Interactive button */
  buttons?: OpenAppFeedCardButtons
  /** Redirect link */
  link?: OpenAppFeedLink
  /** Hour Reminder Status, true-Open, false-Close */
  time_sensitive?: boolean
  /** NotificationsSettings, currently can SettingsNotificationsYesNoClose, EmptyHourDefault for linesNotifications */
  notify?: AppFeedNotify
}

export interface OpenAppFeedCardButton {
  /** Redirect URL */
  multi_url?: OpenAppFeedCardUrl
  /** Interaction type */
  action_type: 'url_page' | 'webhook'
  /** Text */
  text: OpenAppFeedCardText
  /** Button Type */
  button_type?: 'default' | 'primary' | 'success'
  /** action dictionary */
  action_map?: Record<string, string>
}

export interface OpenAppFeedCardButtons {
  /** Button Group */
  buttons: OpenAppFeedCardButton[]
}

export interface OpenAppFeedCardText {
  /** Text */
  text: string
}

export interface OpenAppFeedCardUrl {
  /** Default URL */
  url?: string
  /** Android Platform URL */
  android_url?: string
  /** iOS Platform URL */
  ios_url?: string
  /** PC URL */
  pc_url?: string
}

export interface OpenAppFeedLink {
  /** Link */
  link?: string
}

export interface OpenFailedUserAppFeedCardItem {
  /** Business ID */
  biz_id: string
  /** User ID */
  user_id: string
  /** Reason */
  reason?: '0' | '1' | '2' | '3' | '4'
}

export interface OpenFeedStatusLabel {
  /** Labels text */
  text: string
  /** LabelsType */
  type: 'primary' | 'secondary' | 'success' | 'danger'
}

export interface Operator {
  /** Operator ID */
  operator_id: string
  /** Operator identity, User or Application */
  operator_type: 'app' | 'user'
}

export interface PatchTag {
  /** tagid */
  id?: string
  /** tag name */
  name?: string
  /** Collection of i18nName */
  i18n_names?: TagI18nName[]
}

export interface PatchTagFailReason {
  /** NameRepeat’s Labels id */
  duplicate_id?: string
}

export interface Pin {
  /** Message ID of the Pin */
  message_id: string
  /** Group chat ID where PinMessage is located */
  chat_id?: string
  /** The operator ID of the Pin */
  operator_id?: string
  /** The operator ID type of the Pin */
  operator_id_type?: string
  /** Creation time of the Pin (millisecond timestamp) */
  create_time?: string
}

export interface ReadUser {
  /** UseridType */
  user_id_type: string
  /** Userid */
  user_id: string
  /** ReadTime */
  timestamp: string
  /** tenant key */
  tenant_key?: string
}

export interface ResourceAcceptor {
  /** Resource processing Type */
  processing_type: '1' | '2' | '3'
  /** Transfer resource Hour, resource recipient */
  acceptor_user_id?: string
}

export interface RestrictedModeSetting {
  /** Anti-Leak Mode YesNoOn */
  status?: boolean
  /** Allow screenshots and screen recording */
  screenshot_has_permission_setting?: 'all_members' | 'not_anyone'
  /** AllowDownloadMessageMediumImage, video and file */
  download_has_permission_setting?: 'all_members' | 'not_anyone'
  /** AllowCopy and forward Message */
  message_has_permission_setting?: 'all_members' | 'not_anyone'
}

export interface Scope {
  /** PermissionName, in the form of user.phone:readonly */
  scope_name: string
  /** Status of Permission granted to a tenant application */
  grant_status: 1 | 2
  /** Type of Permission identity, such as user (User identity), tenant (Application identity) */
  scope_type?: 'tenant' | 'user'
}

export interface Sender {
  //** This field identifies the sender’s id */
  id: string
  //** This field identifies the sender’s idType */
  id_type: string
  //** This field identifies the sender’s Type */
  sender_type: string
  /** tenant key */
  tenant_key?: string
}

export interface TagI18nName {
  //** Language */
  locale: string
  /** Name */
  name?: string
}

export interface TagInfo {
  /** id */
  id?: string
  /** LabelsType */
  tag_type?: string
  /** name */
  name?: string
  /** i18n name */
  i18n_names?: TagI18nName[]
  /** CreateTime */
  create_time?: string
  /** UpdatedTime */
  update_time?: string
}

export interface TagInfoWithBindVersion {
  /** LabelsContent */
  tag_info?: TagInfo
  /** Binding time */
  bind_version?: string
}

export interface Unit {
  /** CustomID of the Unit */
  unit_id: string
  /** Unit name */
  name: string
  /** Type of the Unit */
  unit_type: string
}

export interface UnitDepartment {
  /** UnitID */
  unit_id: string
  /** Department ID */
  department_id: string
}

export interface User {
  /** User’s union_id */
  union_id?: string
  /** Unique identifier for a User within a tenant */
  user_id?: string
  /** User’s open_id */
  open_id?: string
  /** User name */
  name: string
  /** English name */
  en_name?: string
  /** Alias */
  nickname?: string
  /** Email */
  email?: string
  /** Phone number */
  mobile: string
  /** Phone number visibility, true for visible, false for invisible, currently default is true. Invisible Hour, organization staff will not be able to inspect the employee’s phone number */
  mobile_visible?: boolean
  /** Gender */
  gender?: 0 | 1 | 2 | 3
  /** Avatar fileKey */
  avatar_key?: string
  /** User avatar information */
  avatar?: AvatarInfo
  /** UserStatus */
  status?: UserStatus
  /** The ID column table of the department where the user belongs */
  department_ids?: string[]
  /** Direct supervisor’s UserID of the User */
  leader_user_id?: string
  /** City */
  city?: string
  /** Country */
  country?: string
  /** Workstation */
  work_station?: string
  /** Onboarding time */
  join_time?: number
  /** YesNoYes tenant super administrator */
  is_tenant_manager?: boolean
  /** Employee ID */
  employee_no?: string
  /** Employee Type */
  employee_type?: number
  /** User sorting information */
  orders?: UserOrder[]
  /** CustomProperties */
  custom_attrs?: UserCustomAttr[]
  /** Corporate email */
  enterprise_email?: string
  /** Position */
  job_title?: string
  /** YesNofrozenUser */
  is_frozen?: boolean
  /** Data residency */
  geo?: string
  /** Rank ID */
  job_level_id?: string
  /** Sequence columnID */
  job_family_id?: string
  /** Parent ID of dotted line */
  dotted_line_leader_user_ids?: string[]
}

export interface UserContactInfo {
  /** User ID, value is the type specified by user_id_type. If the queried phone/email doesn’t exist or user has no permission, this field will be empty. */
  user_id?: string
  /** Phone number */
  mobile?: string
  /** Email */
  email?: string
  /** UserStatus */
  status?: UserStatus
}

export interface UserCustomAttr {
  /** CustomPropertiesType */
  type?: string
  /** CustomPropertiesID */
  id?: string
  /** CustomProperties get Value */
  value?: UserCustomAttrValue
}

export interface UserCustomAttrValue {
  /** PropertiesText */
  text?: string
  /** URL */
  url?: string
  /** URL on PC */
  pc_url?: string
  /** Optionsid, CustomOptions and Image are required for this item */
  option_id?: string
  /** User information */
  generic_user?: CustomAttrGenericUser
}

export interface UserDepartmentInfo {
  /** Corresponding department ID */
  department_id: string
  /** User’s sort order within the department */
  user_order?: number
  /** Inter-departmental Sort by for User */
  department_order?: number
}

export interface UserOpenAppFeedCardDeleter {
  /** Business ID */
  biz_id: string
  /** User ID */
  user_id: string
}

export interface UserOpenAppFeedCardUpdater {
  /** Application Message card */
  app_feed_card: OpenAppFeedCard
  /** User id */
  user_id: string
  /** Updated fields column table */
  update_fields: ('1' | '2' | '3' | '10' | '11' | '12' | '13' | '101' | '102' | '103')[]
}

export interface UserOrder {
  /** Sort by information corresponding department ID */
  department_id?: string
  /** User’s sort order within the department */
  user_order?: number
  /** Inter-departmental Sort by for User */
  department_order?: number
  /** YesNo is the User’s primary department */
  is_primary_dept?: boolean
}

export interface UserStatus {
  /** YesNofrozen */
  is_frozen?: boolean
  /** YesNo resignation */
  is_resigned?: boolean
  /** YesNo activation */
  is_activated?: boolean
  /** YesNoactive exit, active exitMonparagraphTimeafterUserwillAutomaticConvert to resignation */
  is_exited?: boolean
  /** YesNo not joined, requires user confirmation to join team */
  is_unjoin?: boolean
}

export interface WorkCity {
  /** Work city ID */
  work_city_id?: string
  /** Work city name. 1-100 characters, supports Medium, English and symbols */
  name?: string
  /** Multilingual Work City */
  i18n_name?: I18nContent[]
  /** YesNoEnable */
  status?: boolean
}
