/** Retained Feishu OpenAPI declarations from satori@662c3daff128b4b610ebbc393bac388679e60010. */
import type * as Lark from './index.ts'
import {Internal, type Paginated, type Pagination} from '../internal.ts'

declare module '../internal.ts' {
  interface Internal {
    im: Im.Methods
  }
}

export namespace Im {
  export interface Methods {
    message: Message.Methods
    thread: Thread.Methods
    batchMessage: BatchMessage.Methods
    image: Image.Methods
    file: File.Methods
    pin: Pin.Methods
    urlPreview: UrlPreview.Methods
    chat: Chat.Methods
    appFeedCard: AppFeedCard.Methods
    feedCard: FeedCard.Methods
    chatButton: ChatButton.Methods
    bizEntityTagRelation: BizEntityTagRelation.Methods
    tag: Tag.Methods
  }

  export namespace Message {
    export interface Methods {
      resource: Resource.Methods
      reaction: Reaction.Methods
      /**
       * Send message
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/create
       */
      create(body: CreateRequest, query?: CreateQuery): Promise<CreateResponse>
      /**
       * ReplyMessage
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/reply
       */
      reply(message_id: string, body: ReplyRequest): Promise<ReplyResponse>
      /**
       * EditMessage
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/update
       */
      update(message_id: string, body: UpdateRequest): Promise<UpdateResponse>
      /**
       * Forward message
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/forward
       */
      forward(message_id: string, body: ForwardRequest, query?: ForwardQuery): Promise<ForwardResponse>
      /**
       * * Merge forward Message
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/merge_forward
       */
      mergeForward(body: MergeForwardRequest, query?: MergeForwardQuery): Promise<MergeForwardResponse>
      /**
       * Recall message
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/delete
       */
      delete(message_id: string): Promise<void>
      /**
       * Add follow bubble
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/push_follow_up
       */
      pushFollowUp(message_id: string, body: PushFollowUpRequest): Promise<void>
      /**
       * Query message read info
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/read_users
       */
      readUsers(message_id: string, query?: ReadUsersQuery): Paginated<Lark.ReadUser>
      /**
       * Get session history messages
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/list
       */
      list(query?: ListQuery): Paginated<Lark.Message>
      /**
       * Get specified message content
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/get
       */
      get(message_id: string, query?: GetQuery): Promise<GetResponse>
      /**
       * Send in-app urgent message
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/urgent_app
       */
      urgentApp(message_id: string, body: UrgentAppRequest, query?: UrgentAppQuery): Promise<UrgentAppResponse>
      /**
       * Send SMS urgent message
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/urgent_sms
       */
      urgentSms(message_id: string, body: UrgentSmsRequest, query?: UrgentSmsQuery): Promise<UrgentSmsResponse>
      /**
       * Send phone urgent message
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/urgent_phone
       */
      urgentPhone(message_id: string, body: UrgentPhoneRequest, query?: UrgentPhoneQuery): Promise<UrgentPhoneResponse>
      /**
       * Updated sent Message cards
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message/patch
       */
      patch(message_id: string, body: PatchRequest): Promise<void>
    }

    export interface CreateRequest {
      /** Fill in the corresponding message recipient ID based on the value of receive_id_type */
      receive_id: string
      /** MessageType includes: text, post, image, file, audio, media, sticker, interactive, share_chat, share_user, etc. Type definitions refer to [Send message content guide](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/im-v1/message/create_json) */
      msg_type: string
      /**
       * MessageContent, a string after json structure sequence columnization. Different msg_type corresponds to different Content. MessageType includes: text, post, image, file, audio, media, sticker, interactive, share_chat, share_user, etc. For specific format Instructions, refer to: [Send messagecontentInstructions](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/im-v1/message/create_json)
       * <b>Request body size limit</b>:
       * - TextMessage request body cannot exceed 150KB
       * - Card and rich TextMessage request body cannot exceed 30KB
       */
      content: string
      /** A unique string sequence column generated by the developer, used for deduplication in Send message requests; requests with the same uuid can be successfully executed at most linesMon times within 1 hour */
      uuid?: string
    }

    export interface CreateQuery {
      /** Message recipient idType open_id/user_id/union_id/email/chat_id */
      receive_id_type: 'open_id' | 'user_id' | 'union_id' | 'email' | 'chat_id'
    }

    export interface CreateResponse {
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
      sender?: Lark.Sender
      /** MessageContent, JSON structure */
      body?: Lark.MessageBody
      /** Mentioned user or application ID */
      mentions?: Lark.Mention[]
      /** MergeMessage’s MonLevelMessage ID open_message_id */
      upper_message_id?: string
    }

    export interface ReplyRequest {
      /** MessageContent JSON format, format reference: [Send message content guide](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/im-v1/message/create_json) */
      content: string
      /** MessageType, including: text, post, image, file, audio, media, sticker, interactive, share_card, share_user */
      msg_type: string
      /** YesNoIn Topic FormReply; if group chatYesTopic mode, thenAutomaticReplyThis entryMessagetopic */
      reply_in_thread?: boolean
      /** A unique string sequence column generated by the developer, used for deduplication in ReplyMessage requests; requests with the same uuid can be successfully executed at most linesMon times within 1 hour */
      uuid?: string
    }

    export interface ReplyResponse {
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
      sender?: Lark.Sender
      /** MessageContent, JSON structure */
      body?: Lark.MessageBody
      /** Mentioned user or application ID */
      mentions?: Lark.Mention[]
      /** MergeMessage’s MonLevelMessage ID open_message_id */
      upper_message_id?: string
    }

    export interface UpdateRequest {
      /** Message Type, only supports Text(text) and rich Text(post) Type */
      msg_type: string
      /** MessageContent, JSON format */
      content: string
    }

    export interface UpdateResponse {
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
      sender?: Lark.Sender
      /** MessageContent, JSON structure */
      body?: Lark.MessageBody
      /** Mentioned user or application ID */
      mentions?: Lark.Mention[]
      /** MergeMessage’s MonLevelMessage ID open_message_id */
      upper_message_id?: string
    }

    export interface ForwardRequest {
      /** Fill in the corresponding forwarding target ID based on the value of receive_id_type */
      receive_id: string
    }

    export interface ForwardQuery {
      /** Message recipient idType open_id/user_id/union_id/email/chat_id */
      receive_id_type: 'open_id' | 'user_id' | 'union_id' | 'email' | 'chat_id' | 'thread_id'
      /** A unique string sequence column generated by the developer, used for deduplication in forward Message requests; requests with the same uuid can only successfully forward to the same Goal once within 1 hour. */
      uuid?: string
    }

    export interface ForwardResponse {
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
      sender?: Lark.Sender
      /** MessageContent, JSON structure */
      body?: Lark.MessageBody
      /** Mentioned user or application ID */
      mentions?: Lark.Mention[]
      /** MergeMessage’s MonLevelMessage ID open_message_id */
      upper_message_id?: string
    }

    export interface MergeForwardRequest {
      /** Fill in the corresponding forwarding target ID based on the value of receive_id_type */
      receive_id: string
      //** MessageID column table to forward */
      message_id_list: string[]
    }

    export interface MergeForwardQuery {
      /** Message recipient idType open_id/user_id/union_id/email/chat_id */
      receive_id_type: 'open_id' | 'user_id' | 'union_id' | 'email' | 'chat_id' | 'thread_id'
      /** A unique string sequence column generated by the developer, used for deduplication in forward Message requests; requests with the same uuid can only successfully forward to the same Goal once within 1 hour. */
      uuid?: string
    }

    export interface MergeForwardResponse {
      /** New message for Merge forwarding generation */
      message?: Lark.Message
      /** Invalid MessageID column table */
      invalid_message_id_list?: string[]
    }

    export interface PushFollowUpRequest {
      /** Follow up column table */
      follow_ups: Lark.FollowUp[]
    }

    export interface ReadUsersQuery extends Pagination {
      /** The Type of UserID used in this CallsMedium */
      user_id_type: 'user_id' | 'union_id' | 'open_id'
    }

    export interface ListQuery extends Pagination {
      /** Container Type, currently the only available value is "chat", which includes single chat (p2p) and group chat (group). */
      container_id_type: string
      /** The ID of the container, i.e., the chat ID. For details, refer to [Group ID Instructions](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-id-description). */
      container_id: string
      /** Start time of history information (second-level timestamp) */
      start_time?: string
      /** End time of history information (second-level timestamp) */
      end_time?: string
      /** MessageOrder */
      sort_type?: 'ByCreateTimeAsc' | 'ByCreateTimeDesc'
    }

    export interface GetQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
    }

    export interface GetResponse {
      /** message[] */
      items?: Lark.Message[]
    }

    export interface UrgentAppRequest {
      //** This field identifies the idType of GoalUser */
      user_id_list: string[]
    }

    export interface UrgentAppQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type: 'user_id' | 'union_id' | 'open_id'
    }

    export interface UrgentAppResponse {
      /** Invalid Userid */
      invalid_user_id_list: string[]
    }

    export interface UrgentSmsRequest {
      //** This field identifies the idType of GoalUser */
      user_id_list: string[]
    }

    export interface UrgentSmsQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type: 'user_id' | 'union_id' | 'open_id'
    }

    export interface UrgentSmsResponse {
      /** Invalid Userid */
      invalid_user_id_list: string[]
    }

    export interface UrgentPhoneRequest {
      //** This field identifies the idType of GoalUser */
      user_id_list: string[]
    }

    export interface UrgentPhoneQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type: 'user_id' | 'union_id' | 'open_id'
    }

    export interface UrgentPhoneResponse {
      /** Invalid Userid */
      invalid_user_id_list: string[]
    }

    export interface PatchRequest {
      /** MessageContent JSON format, [Send message content guide](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/im-v1/message/create_json), refer to the card format in the documentation */
      content: string
    }

    export namespace Resource {
      export interface Methods {
        /**
         * Retrieve message resource file
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message-resource/get
         */
        get(message_id: string, file_key: string, query?: GetQuery): Promise<ArrayBuffer>
      }

      export interface GetQuery {
        /** Resource Type. Options: "image, file"; image corresponds to Image in MessageMedium and RichTextMessageMedium. file corresponds to file, audio, video (excluding stickers) in MessageMedium */
        type: string
      }
    }

    export namespace Reaction {
      export interface Methods {
        /**
         * AddMessageExpressionReply
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message-reaction/create
         */
        create(message_id: string, body: CreateRequest): Promise<CreateResponse>
        /**
         * Retrieve message emoji reply
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message-reaction/list
         */
        list(message_id: string, query?: ListQuery): Paginated<Lark.MessageReaction>
        /**
         * Delete message emoji reply
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message-reaction/delete
         */
        delete(message_id: string, reaction_id: string): Promise<DeleteResponse>
      }

      export interface CreateRequest {
        /** Resource Type of the reaction */
        reaction_type: Lark.Emoji
      }

      export interface CreateResponse {
        /** Resource ID of the reaction */
        reaction_id?: string
        /** The user who performed the Addreaction action */
        operator?: Lark.Operator
        /** Unix timestamp of the reaction action (Unit: ms) */
        action_time?: string
        /** Resource Type of the reaction */
        reaction_type?: Lark.Emoji
      }

      export interface ListQuery extends Pagination {
        /**
         * Type of message reaction to query [emoji type enum](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/message-reaction/emojis-introduce).
         * - do not pass thisArguments", indicating pulling allTypereaction
         */
        reaction_type?: string
        /** The type of UserID when the operator is a User */
        user_id_type?: 'open_id' | 'union_id' | 'user_id'
      }

      export interface DeleteResponse {
        /** Resource ID of the reaction */
        reaction_id?: string
        /** The user who performed the Addreaction action */
        operator?: Lark.Operator
        /** Unix timestamp of the reaction action (Unit: ms) */
        action_time?: string
        /** Resource Type of the reaction */
        reaction_type?: Lark.Emoji
      }
    }
  }

  export namespace Thread {
    export interface Methods {
      /**
       * Forward topic
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/thread/forward
       */
      forward(thread_id: string, body: ForwardRequest, query?: ForwardQuery): Promise<ForwardResponse>
    }

    export interface ForwardRequest {
      /** Fill in the corresponding forwarding target ID based on the value of receive_id_type */
      receive_id: string
    }

    export interface ForwardQuery {
      /** Message recipient idType open_id/user_id/union_id/email/chat_id/thread_id */
      receive_id_type: 'open_id' | 'user_id' | 'union_id' | 'email' | 'chat_id' | 'thread_id'
      /** A unique string sequence column generated by the developer, used for deduplication in forward Message requests; requests with the same uuid can only successfully forward to the same Goal once within 1 hour. */
      uuid?: string
    }

    export interface ForwardResponse {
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
      sender?: Lark.Sender
      /** MessageContent, JSON structure */
      body?: Lark.MessageBody
      /** Mentioned user or application ID */
      mentions?: Lark.Mention[]
      /** MergeMessage’s MonLevelMessage ID open_message_id */
      upper_message_id?: string
    }
  }

  export namespace BatchMessage {
    export interface Methods {
      /**
       * Batch recall messages
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/batch_message/delete
       */
      delete(batch_message_id: string): Promise<void>
      /**
       * Query batch message push and read counts
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/batch_message/read_user
       */
      readUser(batch_message_id: string): Promise<ReadUserResponse>
      /**
       * Query batch message overall progress
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/batch_message/get_progress
       */
      getProgress(batch_message_id: string): Promise<GetProgressResponse>
    }

    export interface ReadUserResponse {
      read_user?: Lark.BatchMessageReadUser
    }

    export interface GetProgressResponse {
      /** Message sending Progress */
      batch_message_send_progress?: Lark.BatchMessageSendProgress
      /** Message recall Progress */
      batch_message_recall_progress?: Lark.BatchMessageRecallProgress
    }
  }

  export namespace Image {
    export interface Methods {
      /**
       * Upload image
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/image/create
       */
      create(form: CreateForm): Promise<CreateResponse>
      /**
       * DownloadImage
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/image/get
       */
      get(image_key: string): Promise<ArrayBuffer>
    }

    export interface CreateForm {
      /** ImageType */
      image_type: 'message' | 'avatar'
      /**
       * ImageContent
       * **Note:** Uploaded image size cannot exceed 10MB
       */
      image: Blob
    }

    export interface CreateResponse {
      /** Image key */
      image_key?: string
    }
  }

  export namespace File {
    export interface Methods {
      /**
       * Upload file
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/file/create
       */
      create(form: CreateForm): Promise<CreateResponse>
      /**
       * Downloadfile
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/file/get
       */
      get(file_key: string): Promise<ArrayBuffer>
    }

    export interface CreateForm {
      /** fileType */
      file_type: 'opus' | 'mp4' | 'pdf' | 'doc' | 'xls' | 'ppt' | 'stream'
      /** Filename with suffix */
      file_name: string
      /** Period of the file (video, audio), Unit: ms. HourNone method must be filled to display specific Period. */
      duration?: number
      /** fileContent */
      file: Blob
    }

    export interface CreateResponse {
      /** Key of the file */
      file_key?: string
    }
  }

  export namespace Pin {
    export interface Methods {
      /**
       * Pin Message
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/pin/create
       */
      create(body: CreateRequest): Promise<CreateResponse>
      /**
       * Remove Pin Message
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/pin/delete
       */
      delete(message_id: string): Promise<void>
      /**
       * Get pinned messages in group
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/pin/list
       */
      list(query?: ListQuery): Paginated<Lark.Pin>
    }

    export interface CreateRequest {
      /** MessageID to pin */
      message_id: string
    }

    export interface CreateResponse {
      pin?: Lark.Pin
    }

    export interface ListQuery extends Pagination {
      /** Chat ID to get pinned message */
      chat_id: string
      /** Start time of the Pin information (millisecond timestamp) */
      start_time?: string
      /** End time of the Pin information (millisecond timestamp) */
      end_time?: string
    }
  }

  export namespace UrlPreview {
    export interface Methods {
      /**
       * Updated URL Preview
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/url_preview/batch_update
       */
      batchUpdate(body: BatchUpdateRequest): Promise<void>
    }

    export interface BatchUpdateRequest {
      /** tokencolumn table of URLPreview */
      preview_tokens: string[]
      /** The user_open_id that needs URL preview update. If not provided, defaults to updating all members in the URL’s session; if the user is not in that session, cannot update them */
      open_ids?: string[]
    }
  }

  export namespace Chat {
    export interface Methods {
      moderation: Moderation.Methods
      topNotice: TopNotice.Methods
      managers: Managers.Methods
      members: Members.Methods
      announcement: Announcement.Methods
      tab: Tab.Methods
      menuTree: MenuTree.Methods
      menuItem: MenuItem.Methods
      /**
       * Create group
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat/create
       */
      create(body: CreateRequest, query?: CreateQuery): Promise<CreateResponse>
      /**
       * Disband group
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat/delete
       */
      delete(chat_id: string): Promise<void>
      /**
       * Updated group information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat/update
       */
      update(chat_id: string, body: UpdateRequest, query?: UpdateQuery): Promise<void>
      /**
       * Get group information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat/get
       */
      get(chat_id: string, query?: GetQuery): Promise<GetResponse>
      /**
       * Get list of groups where User or Bots are members
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat/list
       */
      list(query?: ListQuery): Paginated<Lark.ListChat>
      /**
       * Search for User or Bots visible group column table
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat/search
       */
      search(query?: SearchQuery): Paginated<Lark.ListChat>
      /**
       * Get group share link
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat/link
       */
      link(chat_id: string, body: LinkRequest): Promise<LinkResponse>
    }

    export interface CreateRequest {
      /** Image Key corresponding to the group avatar. You can obtain it by [uploading an Image](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/image/create) (Note: the ==image_type== for uploading an Image must be specified as ==avatar==) */
      avatar?: string
      /**
       * Group Name
       * **Note:** Public group name length must be at least 2 characters
       */
      name?: string
      /** Group description */
      description?: string
      /** Group internationalization Name */
      i18n_names?: Lark.I18nNames
      /**
       * Create group: Specify the group owner in Hour; if not specified, the Bots that create the group will be the owner.
       * Group owner ID, where IDValue corresponds to the user_id_type in queryArgumentsMedium.
       * For instructions on different IDs, see [User ID concepts](https://open.feishu.cn/document/home/user-identity-introduction/introduction)
       */
      owner_id?: string
      /** Create group hour invited group members, id Type is user_id_type */
      user_id_list?: string[]
      /**
       * Create group: Invite the group Bots in Hour
       * **Note:** To invite bots to the group, use ==app_id==
       */
      bot_id_list?: string[]
      /** Group Message mode */
      group_message_type?: 'chat' | 'thread'
      /**
       * Group Mode
       * **Optional values:**
       * - `group`：group
       */
      chat_mode?: string
      /**
       * Group Type
       * **Optional values:**
       * - `private`：private group
       * - `public`：public group
       */
      chat_type?: string
      /**
       * Group message visibility
       * **Optional values:**
       * - `only_owner`：visible only to group owner and ManageStaff
       * - `all_members`：visible to all members
       * - `not_anyone`：not visible to anyone
       */
      join_message_visibility?: string
      /**
       * Visibility of leave group message
       * **Optional values:**
       * - `only_owner`：visible only to group owner and ManageStaff
       * - `all_members`：visible to all members
       * - `not_anyone`：not visible to anyone
       */
      leave_message_visibility?: string
      /**
       * Group join approval
       * **Optional values:**
       * - `no_approval_required`：None requires Approval
       * - `approval_required`：requires Approval
       */
      membership_approval?: string
      /** Anti-Leak Mode Settings */
      restricted_mode_setting?: Lark.RestrictedModeSetting
      /** Who can expedite */
      urgent_setting?: 'only_owner' | 'all_members'
      /** Who can initiate video conferences */
      video_conference_setting?: 'only_owner' | 'all_members'
      //** Who can edit group information */
      edit_permission?: 'only_owner' | 'all_members'
      /** Hide group member count in Settings */
      hide_member_count_setting?: 'all_members' | 'only_owner'
    }

    export interface CreateQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** If selecting 'Settings group owner as specified User'. You can choose Yes/No to let SettingsCreate group Bots be Managers. This flag marks whether to set group Bots as Managers */
      set_bot_manager?: boolean
      /** Unique string sequence generated by developer for deduplicating group creation requests. Requests with the same uuid can only create 1 group chat within 10 hours. */
      uuid?: string
    }

    export interface CreateResponse {
      /** Group ID */
      chat_id?: string
      /** Group avatar URL */
      avatar?: string
      /** Group Name */
      name?: string
      /** Group description */
      description?: string
      /** Group internationalization Name */
      i18n_names?: Lark.I18nNames
      /** Group Owner ID */
      owner_id?: string
      /** Group Owner ID Type */
      owner_id_type?: string
      /** Who can expedite */
      urgent_setting?: 'only_owner' | 'all_members'
      /** Who can initiate video conferences */
      video_conference_setting?: 'only_owner' | 'all_members'
      /** Add user/bot to group Permission(all_members/only_owner) */
      add_member_permission?: string
      /** Group share permissions (allowed/not_allowed) */
      share_card_permission?: string
      /** atEveryonePermission(all_members/only_owner) */
      at_all_permission?: string
      /** Group edit permission (all_members/only_owner) */
      edit_permission?: string
      /** Group Message mode */
      group_message_type?: string
      /** Group mode */
      chat_mode?: string
      /** Group Type */
      chat_type?: string
      /** The highest priority group tag among Mon */
      chat_tag?: string
      /** YesNoYes external group */
      external?: boolean
      /** tenant key */
      tenant_key?: string
      /** Group join message visibility */
      join_message_visibility?: string
      /** Group message visibility */
      leave_message_visibility?: string
      /** Group join Approval */
      membership_approval?: string
      /** Speaking Permission */
      moderation_permission?: string
      /** Anti-Leak Mode Settings */
      restricted_mode_setting?: Lark.RestrictedModeSetting
      /** Hide group member count in Settings */
      hide_member_count_setting?: 'all_members' | 'only_owner'
    }

    export interface UpdateRequest {
      /** Image Key corresponding to the group avatar. You can obtain it by [uploading an Image](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/image/create) (Note: the ==image_type== for uploading an Image must be specified as ==avatar==) */
      avatar?: string
      /** Group Name */
      name?: string
      /** Group description */
      description?: string
      /** Group internationalization Name */
      i18n_names?: Lark.I18nNames
      /** Add user/bot to group Permission(all_members/only_owner) */
      add_member_permission?: string
      /** Group share permissions (allowed/not_allowed) */
      share_card_permission?: string
      /** at EveryonePermission(all_members/only_owner) */
      at_all_permission?: string
      /** Group edit permission (all_members/only_owner) */
      edit_permission?: string
      /** New group owner ID */
      owner_id?: string
      /** Group join message visibility (only_owner/all_members/not_anyone) */
      join_message_visibility?: string
      /** Group message visibility (only_owner/all_members/not_anyone) */
      leave_message_visibility?: string
      /** Group Approval (no_approval_required/approval_required) */
      membership_approval?: string
      /** Anti-Leak Mode Settings */
      restricted_mode_setting?: Lark.RestrictedModeSetting
      /** Group Type */
      chat_type?: string
      /** Group Message mode */
      group_message_type?: 'chat' | 'thread'
      /** Who can expedite */
      urgent_setting?: 'only_owner' | 'all_members'
      /** Who can initiate video conferences */
      video_conference_setting?: 'only_owner' | 'all_members'
      /** Hide group member count in Settings */
      hide_member_count_setting?: 'all_members' | 'only_owner'
    }

    export interface UpdateQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
    }

    export interface GetQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
    }

    export interface GetResponse {
      /** Group avatar URL */
      avatar?: string
      /** Group Name */
      name?: string
      /** Group description */
      description?: string
      /** Group internationalization Name */
      i18n_names?: Lark.I18nNames
      /** Add user/bot to group Permission(all_members/only_owner) */
      add_member_permission?: string
      /** Group share permissions (allowed/not_allowed) */
      share_card_permission?: string
      /** atEveryonePermission(all_members/only_owner) */
      at_all_permission?: string
      /** Group edit permission (all_members/only_owner) */
      edit_permission?: string
      /** Group Owner ID Type (open_id/user_id/union_id) */
      owner_id_type?: string
      /** Group Owner ID */
      owner_id?: string
      /** User management table columns */
      user_manager_id_list?: string[]
      /** BotsManage staff column table */
      bot_manager_id_list?: string[]
      /** Group Message mode */
      group_message_type?: string
      /** Group mode */
      chat_mode?: string
      /** Group Type */
      chat_type?: string
      /** The highest priority group tag among Mon */
      chat_tag?: string
      /** Group join message visibility */
      join_message_visibility?: string
      /** Group message visibility */
      leave_message_visibility?: string
      /** Group join Approval */
      membership_approval?: string
      /** Speaking Permission */
      moderation_permission?: string
      /** YesNoYes external group */
      external?: boolean
      /** tenant key */
      tenant_key?: string
      /** Number of group members */
      user_count?: string
      /** Number of group bots */
      bot_count?: string
      /** Anti-Leak Mode Settings */
      restricted_mode_setting?: Lark.RestrictedModeSetting
      /** Who can expedite */
      urgent_setting?: 'only_owner' | 'all_members'
      /** Who can initiate video conferences */
      video_conference_setting?: 'only_owner' | 'all_members'
      /** Hide group member count in Settings */
      hide_member_count_setting?: 'all_members' | 'only_owner'
      /** Group status */
      chat_status?: 'normal' | 'dissolved' | 'dissolved_save'
    }

    export interface ListQuery extends Pagination {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Group order */
      sort_type?: 'ByCreateTimeAsc' | 'ByActiveTimeDesc'
    }

    export interface SearchQuery extends Pagination {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Keywords. Note: If query is empty, an empty result will be returned */
      query?: string
    }

    export interface LinkRequest {
      /** Group share link validity period. You can choose values: week, year, permanently, representing 7 days, 1 year, and permanent validity respectively */
      validity_period?: 'week' | 'year' | 'permanently'
    }

    export interface LinkResponse {
      /** Group Share link */
      share_link?: string
      /** Share link expiration Time timestamp (Second level) */
      expire_time?: string
      /** Share link YesNo permanent validity */
      is_permanent?: boolean
    }

    export namespace Moderation {
      export interface Methods {
        /**
         * Updated group speaking Permission
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-moderation/update
         */
        update(chat_id: string, body: UpdateRequest, query?: UpdateQuery): Promise<void>
        /**
         * Get group member speaking permissions
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-moderation/get
         */
        get(chat_id: string, query?: GetQuery): Promise<GetResponse>
      }

      export interface UpdateRequest {
        /** Group speaking mode (all_members/only_owner/moderator_list, where moderator_list indicates the mode where PartialUser can speak) */
        moderation_setting?: string
        /** Select PartialUser’s speakable mode Hour, Add speakable Usercolumn table (Automatically filter Users not in the group) */
        moderator_added_list?: string[]
        /** Select PartialUser’s speakable mode Hour, Remove speakable Usercolumn table (Automatically filter Users not in the group) */
        moderator_removed_list?: string[]
      }

      export interface UpdateQuery {
        /** The Type of UserID used in this CallsMedium */
        user_id_type?: 'user_id' | 'union_id' | 'open_id'
      }

      export interface GetQuery extends Pagination {
        /** The Type of UserID used in this CallsMedium */
        user_id_type?: 'user_id' | 'union_id' | 'open_id'
      }

      export interface GetResponse {
        /** Group speaking mode */
        moderation_setting?: string
        /** Minute page marker, when has_more is true Hour, will return a new page_token with HourBack, No then do not return page_token */
        page_token?: string
        /** YesNo has more items */
        has_more?: boolean
        /** Speakable User column table */
        items?: Lark.ListModerator[]
      }
    }

    export namespace TopNotice {
      export interface Methods {
        /**
         * Updated group pinning
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-top_notice/put_top_notice
         */
        putTopNotice(chat_id: string, body: PutTopNoticeRequest): Promise<void>
        /**
         * Undo group pin
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-top_notice/delete_top_notice
         */
        deleteTopNotice(chat_id: string): Promise<void>
      }

      export interface PutTopNoticeRequest {
        //** Group pin for lines publishing */
        chat_top_notice: Lark.ChatTopNotice[]
      }
    }

    export namespace Managers {
      export interface Methods {
        /**
         * Designate group admin
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-managers/add_managers
         */
        addManagers(chat_id: string, body: AddManagersRequest, query?: AddManagersQuery): Promise<AddManagersResponse>
        /**
         * * Delete group administrator
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-managers/delete_managers
         */
        deleteManagers(chat_id: string, body: DeleteManagersRequest, query?: DeleteManagersQuery): Promise<DeleteManagersResponse>
      }

      export interface AddManagersRequest {
        /** Manager ID to add */
        manager_ids?: string[]
      }

      export interface AddManagersQuery {
        /** Group member id Type open_id/user_id/union_id/app_id */
        member_id_type?: 'user_id' | 'union_id' | 'open_id' | 'app_id'
      }

      export interface AddManagersResponse {
        /** Current group manager ID */
        chat_managers?: string[]
        /** Current group manager bot ID */
        chat_bot_managers?: string[]
      }

      export interface DeleteManagersRequest {
        /** manager_id to be deleted */
        manager_ids?: string[]
      }

      export interface DeleteManagersQuery {
        /** Group member id Type open_id/user_id/union_id/app_id */
        member_id_type?: 'user_id' | 'union_id' | 'open_id' | 'app_id'
      }

      export interface DeleteManagersResponse {
        /** Current group manager ID */
        chat_managers?: string[]
        /** Current group manager bot ID */
        chat_bot_managers?: string[]
      }
    }

    export namespace Members {
      export interface Methods {
        /**
         * Add user or bot to group chat
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-members/create
         */
        create(chat_id: string, body: CreateRequest, query?: CreateQuery): Promise<CreateResponse>
        /**
         * User or Bots actively joining group chats
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-members/me_join
         */
        meJoin(chat_id: string): Promise<void>
        /**
         * Remove user or bot from group chat
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-members/delete
         */
        delete(chat_id: string, body: DeleteRequest, query?: DeleteQuery): Promise<DeleteResponse>
        /**
         * Get group member list
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-members/get
         */
        get(chat_id: string, query?: GetQuery): Promise<GetResponse>
        /**
         * Check if user or bot is in group
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-members/is_in_chat
         */
        isInChat(chat_id: string): Promise<IsInChatResponse>
      }

      export interface CreateRequest {
        /**
         * Member list
         * <b>Note:</b> Each request can add up to 50 Users or 5 Bots, and a group can hold at most 15 Bots
         */
        id_list?: string[]
      }

      export interface CreateQuery {
        /**
         * Group member ID type: open_id/user_id/union_id/app_id
         * <b>Note:</b> To invite Bots to a group, use ==app_id==
         */
        member_id_type?: 'user_id' | 'union_id' | 'open_id' | 'app_id'
        /** Handling method when UnavailableID occurs 0/1/2 */
        succeed_type?: 0 | 1 | 2
      }

      export interface CreateResponse {
        /** ID invalid member column table */
        invalid_id_list?: string[]
        /** ID non-existent member column table */
        not_existed_id_list?: string[]
        /** and more member IDs pending group owner or manager approval */
        pending_approval_id_list?: string[]
      }

      export interface DeleteRequest {
        /** Member column table */
        id_list?: string[]
      }

      export interface DeleteQuery {
        /** Group member id type open_id/user_id/union_id/app_id */
        member_id_type?: 'user_id' | 'union_id' | 'open_id' | 'app_id'
      }

      export interface DeleteResponse {
        //** None effective members column table */
        invalid_id_list?: string[]
      }

      export interface GetQuery extends Pagination {
        /** Group member User ID Type, details refer to [User-related ID concepts](https://open.feishu.cn/document/home/user-identity-introduction/introduction) */
        member_id_type?: 'user_id' | 'union_id' | 'open_id'
      }

      export interface GetResponse {
        /** Member column table */
        items?: Lark.ListMember[]
        /** Minute page marker, when has_more is true Hour, will return a new page_token with HourBack, No then do not return page_token */
        page_token?: string
        /** YesNo has more items */
        has_more?: boolean
        /** Total number of members */
        member_total?: number
      }

      export interface IsInChatResponse {
        /** Whether user or bot is in group */
        is_in_chat?: boolean
      }
    }

    export namespace Announcement {
      export interface Methods {
        /**
         * Updated group announcement information
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-announcement/patch
         */
        patch(chat_id: string, body: PatchRequest): Promise<void>
        /**
         * Get group announcement information
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-announcement/get
         */
        get(chat_id: string, query?: GetQuery): Promise<GetResponse>
      }

      export interface PatchRequest {
        /** Document Current version number int64 Type, returned by get Interface */
        revision: string
        /**
         * Modify document request sequence fields
         * Updated the format of announcement information to be the same as Updated[cloud document](https://open.feishu.cn/document/ukTMukTMukTM/uYDM2YjL2AjN24iNwYjN) format
         */
        requests?: string[]
      }

      export interface GetQuery {
        /** The Type of UserID used in this CallsMedium */
        user_id_type?: 'user_id' | 'union_id' | 'open_id'
      }

      export interface GetResponse {
        /** CCM document sequence column information */
        content?: string
        /** Document current version number (digits only) */
        revision?: string
        /** Document generation timestamp (seconds) */
        create_time?: string
        /** Message updated timestamp (seconds) */
        update_time?: string
        /** Document owner ID type: open_id/user_id/union_id/app_id */
        owner_id_type?: 'user_id' | 'union_id' | 'open_id' | 'app_id'
        /** Document owner ID */
        owner_id?: string
        /** Document last modifier ID type: open_id/user_id/union_id/app_id */
        modifier_id_type?: 'user_id' | 'union_id' | 'open_id' | 'app_id'
        /** ID of last document modifier */
        modifier_id?: string
      }
    }

    export namespace Tab {
      export interface Methods {
        /**
         * AddSessionsLabelsPage
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-tab/create
         */
        create(chat_id: string, body: CreateRequest): Promise<CreateResponse>
        /**
         * Delete sessions labels page
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-tab/delete_tabs
         */
        deleteTabs(chat_id: string, body: DeleteTabsRequest): Promise<DeleteTabsResponse>
        /**
         * Update session labels page
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-tab/update_tabs
         */
        updateTabs(chat_id: string, body: UpdateTabsRequest): Promise<UpdateTabsResponse>
        /**
         * SessionsLabels page Sort by
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-tab/sort_tabs
         */
        sortTabs(chat_id: string, body: SortTabsRequest): Promise<SortTabsResponse>
        /**
         * Fetch session labels page
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-tab/list_tabs
         */
        listTabs(chat_id: string): Promise<ListTabsResponse>
      }

      export interface CreateRequest {
        /** SessionsLabels page */
        chat_tabs: Lark.ChatTab[]
      }

      export interface CreateResponse {
        /** Group Labels column table */
        chat_tabs?: Lark.ChatTab[]
      }

      export interface DeleteTabsRequest {
        /** SessionsLabels page id column table */
        tab_ids: string[]
      }

      export interface DeleteTabsResponse {
        /** Group Labels column table */
        chat_tabs?: Lark.ChatTab[]
      }

      export interface UpdateTabsRequest {
        /** SessionsLabels page */
        chat_tabs?: Lark.ChatTab[]
      }

      export interface UpdateTabsResponse {
        /** Group Labels column table */
        chat_tabs?: Lark.ChatTab[]
      }

      export interface SortTabsRequest {
        /** SessionsLabels page ID column table */
        tab_ids?: string[]
      }

      export interface SortTabsResponse {
        /** Group Labels column table */
        chat_tabs?: Lark.ChatTab[]
      }

      export interface ListTabsResponse {
        /** SessionsLabels page */
        chat_tabs?: Lark.ChatTab[]
      }
    }

    export namespace MenuTree {
      export interface Methods {
        /**
         * Add group menu
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-menu_tree/create
         */
        create(chat_id: string, body: CreateRequest): Promise<CreateResponse>
        /**
         * * Delete group menu
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-menu_tree/delete
         */
        delete(chat_id: string, body: DeleteRequest): Promise<DeleteResponse>
        /**
         * Sort by group menu
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-menu_tree/sort
         */
        sort(chat_id: string, body: SortRequest): Promise<SortResponse>
        /**
         * Get group menu
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-menu_tree/get
         */
        get(chat_id: string): Promise<GetResponse>
      }

      export interface CreateRequest {
        /** Menu to append to the group */
        menu_tree: Lark.ChatMenuTree
      }

      export interface CreateResponse {
        /** Menu existing in the group after append */
        menu_tree?: Lark.ChatMenuTree
      }

      export interface DeleteRequest {
        /** ID of the monthly menu column to be deleted */
        chat_menu_top_level_ids: string[]
      }

      export interface DeleteResponse {
        /** Existing menus in the group */
        menu_tree?: Lark.ChatMenuTree
      }

      export interface SortRequest {
        /** Mon-level menu id column table */
        chat_menu_top_level_ids: string[]
      }

      export interface SortResponse {
        /** Group menu after sorting by */
        menu_tree?: Lark.ChatMenuTree
      }

      export interface GetResponse {
        /** All menus in the group */
        menu_tree?: Lark.ChatMenuTree
      }
    }

    export namespace MenuItem {
      export interface Methods {
        /**
         * Modify group menu information
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/im-v1/chat-menu_item/patch
         */
        patch(chat_id: string, menu_item_id: string, body: PatchRequest): Promise<PatchResponse>
      }

      export interface PatchRequest {
        /** Modified field */
        update_fields: ('ICON' | 'NAME' | 'I18N_NAME' | 'REDIRECT_LINK')[]
        /** Metadata */
        chat_menu_item: Lark.ChatMenuItem
      }

      export interface PatchResponse {
        chat_menu_item?: Lark.ChatMenuItem
      }
    }
  }

  export namespace AppFeedCard {
    export interface Methods {
      batch: Batch.Methods
      /**
       * Create application message flow card
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/app_feed_card/create
       */
      create(body: CreateRequest, query?: CreateQuery): Promise<CreateResponse>
    }

    export interface CreateRequest {
      /** Application Message card */
      app_feed_card?: Lark.OpenAppFeedCard
      /** User ID */
      user_ids?: string[]
    }

    export interface CreateQuery {
      /** User ID Type */
      user_id_type?: 'open_id' | 'union_id' | 'user_id'
    }

    export interface CreateResponse {
      /** Failed card */
      failed_cards?: Lark.OpenFailedUserAppFeedCardItem[]
      /** Card Business ID */
      biz_id?: string
    }

    export namespace Batch {
      export interface Methods {
        /**
         * Updated application Message flow cards
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/app_feed_card-batch/update
         */
        update(body: UpdateRequest, query?: UpdateQuery): Promise<UpdateResponse>
        /**
         * * Delete application Message flow card
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/app_feed_card-batch/delete
         */
        delete(body: DeleteRequest, query?: DeleteQuery): Promise<DeleteResponse>
      }

      export interface UpdateRequest {
        /** Application Message card */
        feed_cards?: Lark.UserOpenAppFeedCardUpdater[]
      }

      export interface UpdateQuery {
        /** The Type of UserID used in this CallsMedium. Optional values are:     - open_id: Identify User by open_id     - user_id: Identify User by user_id     - union_id: Identify User by union_id */
        user_id_type?: 'open_id' | 'user_id' | 'union_id'
      }

      export interface UpdateResponse {
        /** Failed card */
        failed_cards?: Lark.OpenFailedUserAppFeedCardItem[]
      }

      export interface DeleteRequest {
        /** Application Message card */
        feed_cards?: Lark.UserOpenAppFeedCardDeleter[]
      }

      export interface DeleteQuery {
        /** The Type of UserID used in this CallsMedium. Optional values are:     - open_id: Identify User by open_id     - user_id: Identify User by user_id     - union_id: Identify User by union_id */
        user_id_type?: 'open_id' | 'user_id' | 'union_id'
      }

      export interface DeleteResponse {
        /** Failed card */
        failed_cards?: Lark.OpenFailedUserAppFeedCardItem[]
      }
    }
  }

  export namespace FeedCard {
    export interface Methods {
      /**
       * BotsSingle chat immediatelyHourRemind
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/feed_card/bot_time_sentive
       */
      botTimeSentive(body: BotTimeSentiveRequest, query?: BotTimeSentiveQuery): Promise<BotTimeSentiveResponse>
      /**
       * Instant reminder
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/feed_card/patch
       */
      patch(feed_card_id: string, body: PatchRequest, query?: PatchQuery): Promise<PatchResponse>
    }

    export interface BotTimeSentiveRequest {
      /** Temporary Hourly Pinned Status, true-Open, false-Close */
      time_sensitive: boolean
      /** User ID column table */
      user_ids: string[]
    }

    export interface BotTimeSentiveQuery {
      /** The Type of UserID used in this CallsMedium. Optional values are:     - open_id: Identify User by open_id     - user_id: Identify User by user_id     - union_id: Identify User by union_id */
      user_id_type: 'open_id' | 'user_id' | 'union_id'
    }

    export interface BotTimeSentiveResponse {
      /** FailedReason */
      failed_user_reasons?: Lark.FailedReason[]
    }

    export interface PatchRequest {
      /** Temporary Hourly Pinned Status, true-Open, false-Close */
      time_sensitive: boolean
      /** User ID column table */
      user_ids: string[]
    }

    export interface PatchQuery {
      /** The Type of UserID used in this CallsMedium. Optional values are:     - open_id: Identify User by open_id     - user_id: Identify User by user_id     - union_id: Identify User by union_id */
      user_id_type: 'open_id' | 'user_id' | 'union_id'
    }

    export interface PatchResponse {
      /** FailedReason */
      failed_user_reasons?: Lark.FailedReason[]
    }
  }

  export namespace ChatButton {
    export interface Methods {
      /**
       * UpdatedMessage stream card buttons
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/chat_button/update
       */
      update(body: UpdateRequest, query?: UpdateQuery): Promise<UpdateResponse>
    }

    export interface UpdateRequest {
      /** User ID column */
      user_ids?: string[]
      /** Group ID */
      chat_id: string
      /** Button */
      buttons?: Lark.OpenAppFeedCardButtons
    }

    export interface UpdateQuery {
      /** User ID Type */
      user_id_type?: 'open_id' | 'union_id' | 'user_id'
    }

    export interface UpdateResponse {
      /** Failed User */
      failed_user_reasons?: Lark.FailedReason[]
    }
  }

  export namespace BizEntityTagRelation {
    export interface Methods {
      /**
       * Query entity-label binding relationships
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/biz_entity_tag_relation/get
       */
      get(query?: GetQuery): Promise<GetResponse>
      /**
       * Bind labels to group
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/biz_entity_tag_relation/create
       */
      create(body: CreateRequest): Promise<void>
      /**
       * Unbind labels from group
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/biz_entity_tag_relation/update
       */
      update(body: UpdateRequest): Promise<void>
    }

    export interface GetQuery {
      /** Business Type */
      tag_biz_type: 'chat'
      /** Business Entity ID */
      biz_entity_id: string
    }

    export interface GetResponse {
      /** LabelsContent and binding time */
      tag_info_with_bind_versions?: Lark.TagInfoWithBindVersion[]
    }

    export interface CreateRequest {
      /** Business Type */
      tag_biz_type: 'chat'
      /** Business Entity ID */
      biz_entity_id: string
      /** Labelsid */
      tag_ids?: string[]
    }

    export interface UpdateRequest {
      /** Business Type */
      tag_biz_type: 'chat'
      /** Business Entity ID */
      biz_entity_id: string
      /** Labelsid */
      tag_ids?: string[]
    }
  }

  export namespace Tag {
    export interface Methods {
      /**
       * CreateLabels
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/tag/create
       */
      create(body: CreateRequest): Promise<CreateResponse>
      /**
       * Modify labels
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/group/im-v2/tag/patch
       */
      patch(tag_id: string, body: PatchRequest): Promise<PatchResponse>
    }

    export interface CreateRequest {
      /** CreateLabels */
      create_tag: Lark.CreateTag
    }

    export interface CreateResponse {
      /** Create tagid */
      id?: string
      /** CreateFailedReason */
      create_tag_fail_reason?: Lark.CreateTagFailReason
    }

    export interface PatchRequest {
      /** EditLabels */
      patch_tag?: Lark.PatchTag
    }

    export interface PatchResponse {
      /** Edited taginfo */
      tag_info?: Lark.TagInfo
      /** Modify FailedReason */
      patch_tag_fail_reason?: Lark.PatchTagFailReason
    }
  }
}

Internal.define({
  '/im/v1/messages': {
    POST: 'im.message.create',
    GET: { name: 'im.message.list', pagination: { argIndex: 0 } },
  },
  '/im/v1/messages/{message_id}/reply': {
    POST: 'im.message.reply',
  },
  '/im/v1/messages/{message_id}': {
    PUT: 'im.message.update',
    DELETE: 'im.message.delete',
    GET: 'im.message.get',
    PATCH: 'im.message.patch',
  },
  '/im/v1/messages/{message_id}/forward': {
    POST: 'im.message.forward',
  },
  '/im/v1/messages/merge_forward': {
    POST: 'im.message.mergeForward',
  },
  '/im/v1/threads/{thread_id}/forward': {
    POST: 'im.thread.forward',
  },
  '/im/v1/messages/{message_id}/push_follow_up': {
    POST: 'im.message.pushFollowUp',
  },
  '/im/v1/messages/{message_id}/read_users': {
    GET: { name: 'im.message.readUsers', pagination: { argIndex: 1 } },
  },
  '/im/v1/messages/{message_id}/resources/{file_key}': {
    GET: { name: 'im.message.resource.get', type: 'binary' },
  },
  '/im/v1/batch_messages/{batch_message_id}': {
    DELETE: 'im.batchMessage.delete',
  },
  '/im/v1/batch_messages/{batch_message_id}/read_user': {
    GET: 'im.batchMessage.readUser',
  },
  '/im/v1/batch_messages/{batch_message_id}/get_progress': {
    GET: 'im.batchMessage.getProgress',
  },
  '/im/v1/images': {
    POST: { name: 'im.image.create', multipart: true },
  },
  '/im/v1/images/{image_key}': {
    GET: { name: 'im.image.get', type: 'binary' },
  },
  '/im/v1/files': {
    POST: { name: 'im.file.create', multipart: true },
  },
  '/im/v1/files/{file_key}': {
    GET: { name: 'im.file.get', type: 'binary' },
  },
  '/im/v1/messages/{message_id}/urgent_app': {
    PATCH: 'im.message.urgentApp',
  },
  '/im/v1/messages/{message_id}/urgent_sms': {
    PATCH: 'im.message.urgentSms',
  },
  '/im/v1/messages/{message_id}/urgent_phone': {
    PATCH: 'im.message.urgentPhone',
  },
  '/im/v1/messages/{message_id}/reactions': {
    POST: 'im.message.reaction.create',
    GET: { name: 'im.message.reaction.list', pagination: { argIndex: 1 } },
  },
  '/im/v1/messages/{message_id}/reactions/{reaction_id}': {
    DELETE: 'im.message.reaction.delete',
  },
  '/im/v1/pins': {
    POST: 'im.pin.create',
    GET: { name: 'im.pin.list', pagination: { argIndex: 0 } },
  },
  '/im/v1/pins/{message_id}': {
    DELETE: 'im.pin.delete',
  },
  '/im/v2/url_previews/batch_update': {
    POST: 'im.urlPreview.batchUpdate',
  },
  '/im/v1/chats': {
    POST: 'im.chat.create',
    GET: { name: 'im.chat.list', pagination: { argIndex: 0 } },
  },
  '/im/v1/chats/{chat_id}': {
    DELETE: 'im.chat.delete',
    PUT: 'im.chat.update',
    GET: 'im.chat.get',
  },
  '/im/v1/chats/{chat_id}/moderation': {
    PUT: 'im.chat.moderation.update',
    GET: 'im.chat.moderation.get',
  },
  '/im/v1/chats/{chat_id}/top_notice/put_top_notice': {
    POST: 'im.chat.topNotice.putTopNotice',
  },
  '/im/v1/chats/{chat_id}/top_notice/delete_top_notice': {
    POST: 'im.chat.topNotice.deleteTopNotice',
  },
  '/im/v1/chats/search': {
    GET: { name: 'im.chat.search', pagination: { argIndex: 0 } },
  },
  '/im/v1/chats/{chat_id}/link': {
    POST: 'im.chat.link',
  },
  '/im/v1/chats/{chat_id}/managers/add_managers': {
    POST: 'im.chat.managers.addManagers',
  },
  '/im/v1/chats/{chat_id}/managers/delete_managers': {
    POST: 'im.chat.managers.deleteManagers',
  },
  '/im/v1/chats/{chat_id}/members': {
    POST: 'im.chat.members.create',
    DELETE: 'im.chat.members.delete',
    GET: 'im.chat.members.get',
  },
  '/im/v1/chats/{chat_id}/members/me_join': {
    PATCH: 'im.chat.members.meJoin',
  },
  '/im/v1/chats/{chat_id}/members/is_in_chat': {
    GET: 'im.chat.members.isInChat',
  },
  '/im/v1/chats/{chat_id}/announcement': {
    PATCH: 'im.chat.announcement.patch',
    GET: 'im.chat.announcement.get',
  },
  '/im/v1/chats/{chat_id}/chat_tabs': {
    POST: 'im.chat.tab.create',
  },
  '/im/v1/chats/{chat_id}/chat_tabs/delete_tabs': {
    DELETE: 'im.chat.tab.deleteTabs',
  },
  '/im/v1/chats/{chat_id}/chat_tabs/update_tabs': {
    POST: 'im.chat.tab.updateTabs',
  },
  '/im/v1/chats/{chat_id}/chat_tabs/sort_tabs': {
    POST: 'im.chat.tab.sortTabs',
  },
  '/im/v1/chats/{chat_id}/chat_tabs/list_tabs': {
    GET: 'im.chat.tab.listTabs',
  },
  '/im/v1/chats/{chat_id}/menu_tree': {
    POST: 'im.chat.menuTree.create',
    DELETE: 'im.chat.menuTree.delete',
    GET: 'im.chat.menuTree.get',
  },
  '/im/v1/chats/{chat_id}/menu_items/{menu_item_id}': {
    PATCH: 'im.chat.menuItem.patch',
  },
  '/im/v1/chats/{chat_id}/menu_tree/sort': {
    POST: 'im.chat.menuTree.sort',
  },
  '/im/v2/app_feed_card': {
    POST: 'im.appFeedCard.create',
  },
  '/im/v2/app_feed_card/batch': {
    PUT: 'im.appFeedCard.batch.update',
    DELETE: 'im.appFeedCard.batch.delete',
  },
  '/im/v2/feed_cards/bot_time_sentive': {
    PATCH: 'im.feedCard.botTimeSentive',
  },
  '/im/v2/chat_button': {
    PUT: 'im.chatButton.update',
  },
  '/im/v2/feed_cards/{feed_card_id}': {
    PATCH: 'im.feedCard.patch',
  },
  '/im/v2/biz_entity_tag_relation': {
    GET: 'im.bizEntityTagRelation.get',
    POST: 'im.bizEntityTagRelation.create',
    PUT: 'im.bizEntityTagRelation.update',
  },
  '/im/v2/tags': {
    POST: 'im.tag.create',
  },
  '/im/v2/tags/{tag_id}': {
    PATCH: 'im.tag.patch',
  },
})
