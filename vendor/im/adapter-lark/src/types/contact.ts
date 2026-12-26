/** Retained Feishu OpenAPI declarations from satori@662c3daff128b4b610ebbc393bac388679e60010. */
import type * as Lark from './index.ts'
import {Internal, type Paginated, type Pagination} from '../internal.ts'

declare module '../internal.ts' {
  interface Internal {
    contact: Contact.Methods
  }
}

export namespace Contact {
  export interface Methods {
    scope: Scope.Methods
    user: User.Methods
    group: Group.Methods
    customAttr: CustomAttr.Methods
    employeeTypeEnum: EmployeeTypeEnum.Methods
    department: Department.Methods
    unit: Unit.Methods
    functionalRole: FunctionalRole.Methods
    jobLevel: JobLevel.Methods
    jobFamily: JobFamily.Methods
    jobTitle: JobTitle.Methods
    workCity: WorkCity.Methods
  }

  export namespace Scope {
    export interface Methods {
      /**
       * Get address book authorization scope
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/scope/list
       */
      list(query?: ListQuery): Promise<ListResponse>
    }

    export interface ListQuery extends Pagination {
      /** BackValue’s UserID Type */
      user_id_type?: 'open_id' | 'union_id' | 'user_id'
      /** BackValue’s Department ID Type */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface ListResponse {
      /** Authorized department column table, authorization scope is visible to all members. HourBack’s Yes shows all Mon-level department columns of the current enterprise */
      department_ids?: string[]
      /** AuthorizedUser table, the app requested User user_id PermissionHourBack; when the authorization scope is visible to all members HourBack Yes all top-level departments of the current enterprise User table */
      user_ids?: string[]
      /** Authorized User group, the authorization scope is visible to all members HourBack Yes all User groups of the current enterprise */
      group_ids?: string[]
      /** YesNo has more items */
      has_more?: boolean
      /** Minute page marker, when has_more is true Hour, will return a new page_token with HourBack */
      page_token?: string
    }
  }

  export namespace User {
    export interface Methods {
      /**
       * CreateUser
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/create
       */
      create(body: CreateRequest, query?: CreateQuery): Promise<CreateResponse>
      /**
       * Modify user partial information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/patch
       */
      patch(user_id: string, body: PatchRequest, query?: PatchQuery): Promise<PatchResponse>
      /**
       * UpdatedUser ID
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/update_user_id
       */
      updateUserId(user_id: string, body: UpdateUserIdRequest, query?: UpdateUserIdQuery): Promise<void>
      /**
       * Get single user information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/get
       */
      get(user_id: string, query?: GetQuery): Promise<GetResponse>
      /**
       * Batch get user information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/batch
       */
      batch(query?: BatchQuery): Promise<BatchResponse>
      /**
       * Get department’s direct user list
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/find_by_department
       */
      findByDepartment(query?: FindByDepartmentQuery): Paginated<Lark.User>
      /**
       * Passedphone number or retrieve from emailUser ID
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/batch_get_id
       */
      batchGetId(body: BatchGetIdRequest, query?: BatchGetIdQuery): Promise<BatchGetIdResponse>
      /**
       * DeleteUser
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/delete
       */
      delete(user_id: string, body: DeleteRequest, query?: DeleteQuery): Promise<void>
      /**
       * resumeDeletedUser
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/resurrect
       */
      resurrect(user_id: string, body: ResurrectRequest, query?: ResurrectQuery): Promise<void>
      /**
       * Get user list
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/list
       */
      list(query?: ListQuery): Paginated<Lark.User>
      /**
       * Updated all User information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/update
       */
      update(user_id: string, body: UpdateRequest, query?: UpdateQuery): Promise<UpdateResponse>
    }

    export const enum CreateRequestGender {
      /** Confidential */
      Unkown = 0,
      /** Male */
      Male = 1,
      /** Female */
      Female = 2,
      /** Other */
      Others = 3,
    }

    export interface CreateRequest {
      /** Unique identifier for a User within a tenant */
      user_id?: string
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
      gender?: CreateRequestGender
      /** Avatar fileKey */
      avatar_key?: string
      /** The department where the user belongs */
      department_ids: string[]
      /** User’s superior leader */
      leader_user_id?: string
      /** City */
      city?: string
      /** Country */
      country?: string
      /** Workstation */
      work_station?: string
      /** Onboarding time */
      join_time?: number
      /** Employee ID */
      employee_no?: string
      /** Employee Type */
      employee_type: number
      /** User sorting information */
      orders?: Lark.UserOrder[]
      /** CustomProperties */
      custom_attrs?: Lark.UserCustomAttr[]
      /** Corporate email */
      enterprise_email?: string
      /** Position */
      job_title?: string
      /** Data residency */
      geo?: string
      /** Rank ID */
      job_level_id?: string
      /** Sequence columnID */
      job_family_id?: string
      /** Minute assigned User seat ID column table */
      subscription_ids?: string[]
      /** Parent ID of dotted line */
      dotted_line_leader_user_ids?: string[]
    }

    export interface CreateQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /**
       * Department ID type used in this call.
       * For instructions on different IDs, see [Department ID instructions](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/field-overview#23857fe0)
       */
      department_id_type?: 'department_id' | 'open_department_id'
      /** Used for idempotency check to prevent duplicate requests. String type, generated by the client. */
      client_token?: string
    }

    export interface CreateResponse {
      user?: Lark.User
    }

    export const enum PatchRequestGender {
      /** Confidential */
      Unkown = 0,
      /** Male */
      Male = 1,
      /** Female */
      Female = 2,
      /** Other */
      Others = 3,
    }

    export interface PatchRequest {
      /** UserName */
      name?: string
      /** English name */
      en_name?: string
      /** Alias */
      nickname?: string
      /** Email */
      email?: string
      /** The user’s phone number */
      mobile?: string
      /** Phone number visibility, true for visible, false for invisible, currently default is true. Invisible Hour, organization staff will not be able to inspect the employee’s phone number */
      mobile_visible?: boolean
      /** Gender */
      gender?: PatchRequestGender
      /** Avatar fileKey */
      avatar_key?: string
      /** The ID of the department where the user belongs */
      department_ids?: string[]
      /** User’s direct superior */
      leader_user_id?: string
      /** City */
      city?: string
      /** Country */
      country?: string
      /** Workstation */
      work_station?: string
      /** Onboarding time */
      join_time?: number
      /** Employee ID */
      employee_no?: string
      /** Employee Type */
      employee_type?: number
      /** User sorting information */
      orders?: Lark.UserOrder[]
      /** CustomProperties */
      custom_attrs?: Lark.UserCustomAttr[]
      /** Corporate email */
      enterprise_email?: string
      /** Position */
      job_title?: string
      /** YesNofrozenUser */
      is_frozen?: boolean
      /** Rank ID */
      job_level_id?: string
      /** Sequence columnID */
      job_family_id?: string
      /** Minute assigned User seat ID column table */
      subscription_ids?: string[]
      /** Parent ID of dotted line */
      dotted_line_leader_user_ids?: string[]
    }

    export interface PatchQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface PatchResponse {
      user?: Lark.User
    }

    export interface UpdateUserIdRequest {
      /** Custom new UserID */
      new_user_id: string
    }

    export interface UpdateUserIdQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
    }

    export interface GetQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /**
       * Department ID type used in this call
       * Instructions for different IDs [Department ID Instructions](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/field-overview#23857fe0)
       */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface GetResponse {
      user?: Lark.User
    }

    export interface BatchQuery {
      //** UserID column table to query */
      user_ids: string[]
      /** Specifies the user ID type in the request */
      user_id_type?: 'open_id' | 'union_id' | 'user_id'
      /** Specifies the department ID type associated with users in query results */
      department_id_type?: 'open_department_id' | 'department_id'
    }

    export interface BatchResponse {
      /** The queried User information, whose MediumProblem UserID does not BackResult. */
      items?: Lark.User[]
    }

    export interface FindByDepartmentQuery extends Pagination {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /**
       * Department ID type used in this call
       * For department IDType differences, see [Department ID Instructions](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/field-overview#23857fe0)
       */
      department_id_type?: 'department_id' | 'open_department_id'
      /**
       * This field is required to get users under the department. Root department ID is 0.
       * IDValue corresponds to the department_id_type of query ArgumentsMedium.
       * Instructions for different IDs and how to obtain department_id see [Department ID Instructions](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/field-overview#23857fe0)
       */
      department_id: string
    }

    export interface BatchGetIdRequest {
      /**
       * User emails to query (max 50).
       * Note: emails and mobiles are independent, each user email returns corresponding user ID.
       * The returned user IDs count equals the sum of emails and mobiles counts.
       */
      emails?: string[]
      /**
       * User phone numbers to query (max 50).
       * Note
       * 1. emailsandmobilesmutually independent, eachUserphone numberBackcorrespondingUserID。
       * 2. Phone numbers from non-Medium mainland China regions require an Add country/region code starting with "+".
       */
      mobiles?: string[]
      /** Query Result includes resigned employees. You can query the ID of resigned Users */
      include_resigned?: boolean
    }

    export interface BatchGetIdQuery {
      /** Back’s UserID Type */
      user_id_type?: 'open_id' | 'union_id' | 'user_id'
    }

    export interface BatchGetIdResponse {
      /** User ID information corresponding to phone number or email */
      user_list?: Lark.UserContactInfo[]
    }

    export interface DeleteRequest {
      /** Department group recipient. When the group owner is deleted, transfer ownership to the specified recipient. If no recipient is specified, defaults to transferring to the first person who joined the group */
      department_chat_acceptor_user_id?: string
      /** External group recipient. When the external group owner (DeleteUser) is removed, transfer ownership to the specified recipient. If no recipient is specified, default to the first member in the same organization who joined the group. If only this user exists in the organization within the group, disband the external group. */
      external_chat_acceptor_user_id?: string
      /** Document recipient. When a user is deleted, their documents are transferred to the recipient. If no recipient is specified, documents are transferred to the direct superior by default. If no direct superior exists, the documents remain under the original user’s name. */
      docs_acceptor_user_id?: string
      /** Sun process receiver. When User is deleted, their Sun processes are transferred to the receiver. If no receiver is specified, defaults to direct superior. If no direct superior exists, the Sun process resources are deleted directly. */
      calendar_acceptor_user_id?: string
      /** Application recipient. When a User is deleted, their created applications will be transferred to the recipient. If no recipient is specified, they will be transferred to the immediate superior by default. If there is no immediate superior, the applications will remain under the deleted User’s name, but the User cannot sign in to the developer console to manage them. Administrators can manually transfer these applications to others in the management backend. */
      application_acceptor_user_id?: string
      /** Memo recipient. When a User is deleted, their memo resources are transferred to the recipient. If no recipient is specified, the resources are transferred to their direct superior by default. If there is no direct superior, the memos remain under the User’s name. */
      minutes_acceptor_user_id?: string
      /** Feishu questionnaire recipient. When a User is deleted, their Feishu questionnaire resources are transferred to the recipient. If no recipient is specified, it defaults to the direct superior. If there is no direct superior, the Feishu questionnaire resources are directly deleted. */
      survey_acceptor_user_id?: string
      /** How to handle User’s email resources. When a User is deleted, process their email resources according to the Commands passed. If no Commands are passed, transfer the resources to their direct superior by default. If no superior exists, keep the resources under the User’s name. */
      email_acceptor?: Lark.ResourceAcceptor
      /** Recipient of User’s integrated Platform resources */
      anycross_acceptor_user_id?: string
    }

    export interface DeleteQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
    }

    export interface ResurrectRequest {
      /** Specifies the department where the user belongs after resume */
      departments?: Lark.UserDepartmentInfo[]
      /** Specifies the seat allocation after resume */
      subscription_ids?: string[]
    }

    export interface ResurrectQuery {
      /** UseridType */
      user_id_type?: 'open_id' | 'union_id' | 'user_id'
      /** Department idType */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface ListQuery extends Pagination {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
      /** Fill this field to get all Users under the department, optional. */
      department_id?: string
    }

    export const enum UpdateRequestGender {
      /** Confidential */
      Unkown = 0,
      /** Male */
      Male = 1,
      /** Female */
      Female = 2,
      /** Other */
      Others = 3,
    }

    export interface UpdateRequest {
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
      gender?: UpdateRequestGender
      /** Avatar fileKey */
      avatar_key?: string
      /** The ID of the department where the user belongs */
      department_ids: string[]
      /** User’s direct superior */
      leader_user_id?: string
      /** City */
      city?: string
      /** Country */
      country?: string
      /** Workstation */
      work_station?: string
      /** Onboarding time */
      join_time?: number
      /** Employee ID */
      employee_no?: string
      /** Employee Type */
      employee_type: number
      /** User sorting information */
      orders?: Lark.UserOrder[]
      /** CustomProperties */
      custom_attrs?: Lark.UserCustomAttr[]
      /** Corporate email */
      enterprise_email?: string
      /** Position */
      job_title?: string
      /** YesNofrozenUser */
      is_frozen?: boolean
    }

    export interface UpdateQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface UpdateResponse {
      user?: Lark.User
    }
  }

  export namespace Group {
    export interface Methods {
      member: Member.Methods
      /**
       * CreateUser group
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/group/create
       */
      create(body: CreateRequest, query?: CreateQuery): Promise<CreateResponse>
      /**
       * Updated User groups
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/group/patch
       */
      patch(group_id: string, body: PatchRequest, query?: PatchQuery): Promise<void>
      /**
       * Query specific user group
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/group/get
       */
      get(group_id: string, query?: GetQuery): Promise<GetResponse>
      /**
       * Query group list
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/group/simplelist
       */
      simplelist(query?: SimplelistQuery): Paginated<Lark.Group, 'grouplist'>
      /**
       * Query user’s group membership
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/group/member_belong
       */
      memberBelong(query?: MemberBelongQuery): Paginated<string, 'group_list'>
      /**
       * DeleteUser group
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/group/delete
       */
      delete(group_id: string): Promise<void>
    }

    export const enum CreateRequestType {
      /** Regular User group */
      Assign = 1,
      /** ActivityUser group */
      Dynamic = 2,
    }

    export interface CreateRequest {
      /** User group name, unique within enterprise, max length: 100 characters */
      name: string
      /** User group Description */
      description?: string
      /** User group type. Default is 1 for regular user group */
      type?: CreateRequestType
      /**
       * Custom User group ID. You can customize it in CreateHourCustom; if not customized, it will be automatically generated by SYSTEM. group_id cannot be modified after the User group is created.
       * Custom group_id data validation rules:
       * Max length: 64 characters
       * Validation rules: Alphanumeric combination, no spaces allowed
       */
      group_id?: string
    }

    export interface CreateQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'open_department_id' | 'department_id'
    }

    export interface CreateResponse {
      /** User group ID */
      group_id: string
    }

    export interface PatchRequest {
      /** User group name, unique within enterprise, max length: 100 characters */
      name?: string
      /**
       * User group Description information
       * Max length: 500 words
       */
      description?: string
    }

    export interface PatchQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface GetQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'open_department_id' | 'department_id'
    }

    export interface GetResponse {
      /** User group details */
      group: Lark.Group
    }

    export const enum SimplelistQueryType {
      /** Regular User group */
      Assign = 1,
      /** ActivityUser group */
      Dynamic = 2,
    }

    export interface SimplelistQuery extends Pagination {
      /** User group type */
      type?: SimplelistQueryType
    }

    export const enum MemberBelongQueryGroupType {
      /** Regular User group */
      Assign = 1,
      /** ActivityUser group */
      Dynamic = 2,
    }

    export interface MemberBelongQuery extends Pagination {
      /** Member ID */
      member_id: string
      /** Member ID Type */
      member_id_type?: 'open_id' | 'union_id' | 'user_id'
      /** The Type of User group to be retrieved */
      group_type?: MemberBelongQueryGroupType
    }

    export namespace Member {
      export interface Methods {
        /**
         * AddUsermember
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/group-member/add
         */
        add(group_id: string, body: AddRequest): Promise<void>
        /**
         * Batch add group members
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/group-member/batch_add
         */
        batchAdd(group_id: string, body: BatchAddRequest): Promise<BatchAddResponse>
        /**
         * Query group member list
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/group-member/simplelist
         */
        simplelist(group_id: string, query?: SimplelistQuery): Paginated<Lark.Memberlist, 'memberlist'>
        /**
         * Remove group member
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/group-member/remove
         */
        remove(group_id: string, body: RemoveRequest): Promise<void>
        /**
         * Batch remove group members
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/group-member/batch_remove
         */
        batchRemove(group_id: string, body: BatchRemoveRequest): Promise<void>
      }

      export interface AddRequest {
        /** Type of User group members, takes 'user' as Value */
        member_type: 'user'
        /** When member_type=user, member_id_type indicates user_id_type, with enum values being open_id, union_id, user_id */
        member_id_type: 'open_id' | 'union_id' | 'user_id'
        /** Add member ID */
        member_id: string
      }

      export interface BatchAddRequest {
        /** Member to add */
        members?: Lark.Memberlist[]
      }

      export interface BatchAddResponse {
        /** Member add operation result */
        results?: Lark.MemberResult[]
      }

      export interface SimplelistQuery extends Pagination {
        /**
         * Desired member ID type
         * When member_type=user, member_id_type represents user_id_type with enum values open_id, union_id and user_id.
         * When member_type=department, member_id_type represents department_id_type with enum values open_id and department_id.
         */
        member_id_type?: 'open_id' | 'union_id' | 'user_id' | 'department_id'
        /** The Type of User group members to be retrieved. */
        member_type?: 'user' | 'department'
      }

      export interface RemoveRequest {
        /** Type of User group members, takes 'user' as Value */
        member_type: 'user'
        /** User Group Member ID for Remove Operation */
        member_id: string
        /** When member_type=user, member_id_type indicates user_id_type, with enum values being open_id, union_id, user_id */
        member_id_type: 'open_id' | 'union_id' | 'user_id'
      }

      export interface BatchRemoveRequest {
        /** Member to remove */
        members: Lark.Memberlist[]
      }
    }
  }

  export namespace CustomAttr {
    export interface Methods {
      /**
       * Get enterprise custom user fields
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/custom_attr/list
       */
      list(query?: Pagination): Paginated<Lark.CustomAttr>
    }
  }

  export namespace EmployeeTypeEnum {
    export interface Methods {
      /**
       * AddedPersonnelType
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/employee_type_enum/create
       */
      create(body: CreateRequest): Promise<CreateResponse>
      /**
       * Updated personnel Type
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/employee_type_enum/update
       */
      update(enum_id: string, body: UpdateRequest): Promise<UpdateResponse>
      /**
       * Query personnel type
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/employee_type_enum/list
       */
      list(query?: Pagination): Paginated<Lark.EmployeeTypeEnum>
      /**
       * * Delete personnel Type
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/employee_type_enum/delete
       */
      delete(enum_id: string): Promise<void>
    }

    export const enum CreateRequestEnumType {
      /** Built inType */
      Defualt = 1,
      /** Custom */
      Custom = 2,
    }

    export const enum CreateRequestEnumStatus {
      /** Activate */
      Active = 1,
      /** Inactive */
      Inactive = 2,
    }

    export interface CreateRequest {
      /** Enum Content */
      content: string
      /** Type */
      enum_type: CreateRequestEnumType
      /** Type */
      enum_status: CreateRequestEnumStatus
      /** i18n definition */
      i18n_content?: Lark.I18nContent[]
    }

    export interface CreateResponse {
      /** Create personnel TypeInterface */
      employee_type_enum?: Lark.EmployeeTypeEnum
    }

    export const enum UpdateRequestEnumType {
      /** Built inType */
      Defualt = 1,
      /** Custom */
      Custom = 2,
    }

    export const enum UpdateRequestEnumStatus {
      /** Activate */
      Active = 1,
      /** Inactive */
      Inactive = 2,
    }

    export interface UpdateRequest {
      /** Enum Content */
      content: string
      /** Type */
      enum_type: UpdateRequestEnumType
      /** Type */
      enum_status: UpdateRequestEnumStatus
      /** i18n definition */
      i18n_content?: Lark.I18nContent[]
    }

    export interface UpdateResponse {
      employee_type_enum?: Lark.EmployeeTypeEnum
    }
  }

  export namespace Department {
    export interface Methods {
      /**
       * Create department
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/create
       */
      create(body: CreateRequest, query?: CreateQuery): Promise<CreateResponse>
      /**
       * Modify department partial information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/patch
       */
      patch(department_id: string, body: PatchRequest, query?: PatchQuery): Promise<PatchResponse>
      /**
       * Updated all department information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/update
       */
      update(department_id: string, body: UpdateRequest, query?: UpdateQuery): Promise<UpdateResponse>
      /**
       * Updated department ID
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/update_department_id
       */
      updateDepartmentId(department_id: string, body: UpdateDepartmentIdRequest, query?: UpdateDepartmentIdQuery): Promise<void>
      /**
       * Convert department group to regular group
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/unbind_department_chat
       */
      unbindDepartmentChat(body: UnbindDepartmentChatRequest, query?: UnbindDepartmentChatQuery): Promise<void>
      /**
       * Get single department information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/get
       */
      get(department_id: string, query?: GetQuery): Promise<GetResponse>
      /**
       * Batch get department information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/batch
       */
      batch(query?: BatchQuery): Promise<BatchResponse>
      /**
       * Get sub-department list
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/children
       */
      children(department_id: string, query?: ChildrenQuery): Paginated<Lark.Department>
      /**
       * Get parent department information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/parent
       */
      parent(query?: ParentQuery): Paginated<Lark.Department>
      /**
       * Search department
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/search
       */
      search(body: SearchRequest, query?: SearchQuery): Paginated<Lark.Department>
      /**
       * * Delete department
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/delete
       */
      delete(department_id: string, query?: DeleteQuery): Promise<void>
      /**
       * Get department information list
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/list
       */
      list(query?: ListQuery): Paginated<Lark.Department>
    }

    export interface CreateRequest {
      /** Department Name */
      name: string
      /** Internationalized department Name */
      i18n_name?: Lark.DepartmentI18nName
      /** The ID of the parent department */
      parent_department_id: string
      /** Custom department ID of this department */
      department_id?: string
      /** Department head UserID */
      leader_user_id?: string
      /** Department’s Sort by */
      order?: string
      /** YesNoCreate department group, Default is not to Create */
      create_group_chat?: boolean
      /** Department Owner */
      leaders?: Lark.DepartmentLeader[]
      /** Department group employee type restriction */
      group_chat_employee_types?: number[]
      /** Department HRBP */
      department_hrbps?: string[]
    }

    export interface CreateQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /**
       * Department ID type used in this call
       * For instructions on different IDs, see [Department ID instructions](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/field-overview#23857fe0)
       */
      department_id_type?: 'department_id' | 'open_department_id'
      /** Used for idempotency check to prevent duplicate requests. String type, generated by the client. */
      client_token?: string
    }

    export interface CreateResponse {
      department?: Lark.Department
    }

    export interface PatchRequest {
      /** Department name */
      name?: string
      /** Internationalized department Name */
      i18n_name?: Lark.DepartmentI18nName
      /** Parent department ID */
      parent_department_id?: string
      /** leaderID */
      leader_user_id?: string
      /** Department’s Sort by */
      order?: string
      /** YesNoCreate department group, Default is not to Create */
      create_group_chat?: boolean
      /** Department Owner */
      leaders?: Lark.DepartmentLeader[]
      /** Department group employee type restriction */
      group_chat_employee_types?: number[]
      /** Department HRBP */
      department_hrbps?: string[]
    }

    export interface PatchQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface PatchResponse {
      department?: Lark.Department
    }

    export interface UpdateRequest {
      /** Department Name */
      name: string
      /** Internationalized department Name */
      i18n_name?: Lark.DepartmentI18nName
      /** Parent department ID */
      parent_department_id: string
      /** LeaderID */
      leader_user_id?: string
      /** Department’s Sort by */
      order?: string
      /** YesNoCreate department group, Default is not to Create */
      create_group_chat?: boolean
      /** Department Owner */
      leaders?: Lark.DepartmentLeader[]
      /** Department group employee type restriction */
      group_chat_employee_types?: number[]
    }

    export interface UpdateQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface UpdateResponse {
      department?: Lark.Department
    }

    export interface UpdateDepartmentIdRequest {
      /** New custom department ID for this department */
      new_department_id: string
    }

    export interface UpdateDepartmentIdQuery {
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface UnbindDepartmentChatRequest {
      /** Department ID */
      department_id: string
    }

    export interface UnbindDepartmentChatQuery {
      /** Type of department ID used by CallsMedium, default is "open_department_id" */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface GetQuery {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /**
       * Department ID type used in this call
       * Instructions for different IDs [Department ID Instructions](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/field-overview#23857fe0)
       */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface GetResponse {
      department?: Lark.Department
    }

    export interface BatchQuery {
      /** The department ID column table for query, Type needs to correspond to department_id_type */
      department_ids: string[]
      /** Instructions request Mediumdepartment_id_listArguments department ID Type used */
      department_id_type?: 'open_department_id' | 'department_id'
      /** Specifies the user ID type associated with the recorded result (e.g., department leader) */
      user_id_type?: 'open_id' | 'union_id' | 'user_id'
    }

    export interface BatchResponse {
      /** The queried department information, whose MediumProblem department ID does not BackResult. */
      items?: Lark.Department[]
    }

    export interface ChildrenQuery extends Pagination {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /**
       * Department ID type used in this call
       * Instructions for different IDs and how to obtain department_id see [Department ID Instructions](https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/department/field-overview#23857fe0)
       */
      department_id_type?: 'department_id' | 'open_department_id'
      /** YesNo recursively get sub-departments */
      fetch_child?: boolean
    }

    export interface ParentQuery extends Pagination {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
      /** Department ID */
      department_id: string
    }

    export interface SearchRequest {
      /** Search keywords, matching field is department name (Unsupported matching department international name) */
      query: string
    }

    export interface SearchQuery extends Pagination {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface DeleteQuery {
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface ListQuery extends Pagination {
      /** The Type of UserID used in this CallsMedium */
      user_id_type?: 'user_id' | 'union_id' | 'open_id'
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
      /** Parent department ID. Fill to get all sub-departments. The ID here must match the type specified by department_id_type. */
      parent_department_id?: string
      /** YesNo recursively get sub-departments */
      fetch_child?: boolean
    }
  }

  export namespace Unit {
    export interface Methods {
      /**
       * CreateUnit
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/unit/create
       */
      create(body: CreateRequest): Promise<CreateResponse>
      /**
       * Modify unit information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/unit/patch
       */
      patch(unit_id: string, body: PatchRequest): Promise<void>
      /**
       * Establish binding between department and unit
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/unit/bind_department
       */
      bindDepartment(body: BindDepartmentRequest): Promise<void>
      /**
       * Remove binding between department and unit
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/unit/unbind_department
       */
      unbindDepartment(body: UnbindDepartmentRequest): Promise<void>
      /**
       * Get list of departments bound to unit
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/unit/list_department
       */
      listDepartment(query?: ListDepartmentQuery): Paginated<Lark.UnitDepartment, 'departmentlist'>
      /**
       * Get unit information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/unit/get
       */
      get(unit_id: string): Promise<GetResponse>
      /**
       * Get unit list
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/unit/list
       */
      list(query?: Pagination): Paginated<Lark.Unit, 'unitlist'>
      /**
       * DeleteUnit
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/unit/delete
       */
      delete(unit_id: string): Promise<void>
    }

    export interface CreateRequest {
      /** UnitCustomID. Excludes DefaultAutomaticGeneration. Size range 1-64 bytes, must be alphanumeric */
      unit_id?: string
      /** Unit name, length must be 1-100 characters */
      name: string
      /** UnitType, length range 1-100 characters, cannot be modified after creation */
      unit_type: string
    }

    export interface CreateResponse {
      /** CustomID of the Unit */
      unit_id: string
    }

    export interface PatchRequest {
      /** Unit name */
      name?: string
    }

    export interface BindDepartmentRequest {
      /** UnitID */
      unit_id: string
      /** Department ID associated with the Unit */
      department_id: string
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface UnbindDepartmentRequest {
      /** UnitID */
      unit_id: string
      /** Department ID to be disassociated */
      department_id: string
      /** Type of department ID used by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface ListDepartmentQuery extends Pagination {
      /** UnitID */
      unit_id: string
      /** Type of department ID pre-fetched by CallsMedium */
      department_id_type?: 'department_id' | 'open_department_id'
    }

    export interface GetResponse {
      /** Unit information */
      unit: Lark.Unit
    }
  }

  export namespace FunctionalRole {
    export interface Methods {
      member: Member.Methods
      /**
       * CreateRole
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/functional_role/create
       */
      create(body: CreateRequest): Promise<CreateResponse>
      /**
       * Modify role name
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/functional_role/update
       */
      update(role_id: string, body: UpdateRequest): Promise<void>
      /**
       * DeleteRole
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/functional_role/delete
       */
      delete(role_id: string): Promise<void>
    }

    export interface CreateRequest {
      /** Role name, unique within a single tenant */
      role_name: string
    }

    export interface CreateResponse {
      /** Role ID, unique within a single tenant */
      role_id: string
    }

    export interface UpdateRequest {
      /** Modified RoleName, unique under single tenant */
      role_name: string
    }

    export namespace Member {
      export interface Methods {
        /**
         * Batch add role members
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/functional_role-member/batch_create
         */
        batchCreate(role_id: string, body: BatchCreateRequest, query?: BatchCreateQuery): Promise<BatchCreateResponse>
        /**
         * Batch set role member management scope
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/functional_role-member/scopes
         */
        scopes(role_id: string, body: ScopesRequest, query?: ScopesQuery): Promise<ScopesResponse>
        /**
         * Query a role member’s management scope
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/functional_role-member/get
         */
        get(role_id: string, member_id: string, query?: GetQuery): Promise<GetResponse>
        /**
         * Query all members under a role
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/functional_role-member/list
         */
        list(role_id: string, query?: ListQuery): Paginated<Lark.FunctionalRoleMember, 'members'>
        /**
         * Delete members under the role
         * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/functional_role-member/batch_delete
         */
        batchDelete(role_id: string, body: BatchDeleteRequest, query?: BatchDeleteQuery): Promise<BatchDeleteResponse>
      }

      export interface BatchCreateRequest {
        /** Role member column table for RoleAdd (Mon approves User’s UserID column table) */
        members: string[]
      }

      export interface BatchCreateQuery {
        /** Member ID Type */
        user_id_type?: 'open_id' | 'union_id' | 'user_id'
      }

      export interface BatchCreateResponse {
        /** Batch added role member result set */
        results?: Lark.FunctionalRoleMemberResult[]
      }

      export interface ScopesRequest {
        /** Modified role member columns (batch UserID columns for role members) */
        members: string[]
        /** Management scope of users within the role */
        departments: string[]
      }

      export interface ScopesQuery {
        /** User ID Type */
        user_id_type?: 'open_id' | 'union_id' | 'user_id'
        /** Type of department ID used by CallsMedium */
        department_id_type?: 'department_id' | 'open_department_id'
      }

      export interface ScopesResponse {
        /** Batch update role member management scope result set */
        results?: Lark.FunctionalRoleMemberResult[]
      }

      export interface GetQuery {
        /** User ID Type */
        user_id_type?: 'open_id' | 'union_id' | 'user_id'
        /** Type of department ID used by CallsMedium */
        department_id_type?: 'department_id' | 'open_department_id'
      }

      export interface GetResponse {
        /** Manage scope of members */
        member?: Lark.FunctionalRoleMember
      }

      export interface ListQuery extends Pagination {
        /** User ID Type */
        user_id_type?: 'open_id' | 'union_id' | 'user_id'
        /** Type of department ID used by CallsMedium */
        department_id_type?: 'department_id' | 'open_department_id'
      }

      export interface BatchDeleteRequest {
        /** Role member column table for RoleDelete (Mon approves User’s UserID column table) */
        members?: string[]
      }

      export interface BatchDeleteQuery {
        /** Member ID Type */
        user_id_type?: 'open_id' | 'union_id' | 'user_id'
      }

      export interface BatchDeleteResponse {
        /** Batch added role member result set */
        result?: Lark.FunctionalRoleMemberResult[]
      }
    }
  }

  export namespace JobLevel {
    export interface Methods {
      /**
       * Create rank
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_level/create
       */
      create(body: CreateRequest): Promise<CreateResponse>
      /**
       * Updated job level
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_level/update
       */
      update(job_level_id: string, body: UpdateRequest): Promise<UpdateResponse>
      /**
       * Get single job level information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_level/get
       */
      get(job_level_id: string): Promise<GetResponse>
      /**
       * Get tenant job level list
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_level/list
       */
      list(query?: ListQuery): Paginated<Lark.JobLevel>
      /**
       * * Delete position level
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_level/delete
       */
      delete(job_level_id: string): Promise<void>
    }

    export interface CreateRequest {
      /** Rank Name */
      name: string
      /** Rank Description */
      description?: string
      /** Rank Sort by. You can fill in a natural number value between 100-100000, SYSTEM will sort from small to large based on the value. If this field is not filled, it will be added to the end of the current rank column table by default (maximum value) */
      order?: number
      /** YesNoEnable */
      status: boolean
      /** Multilingual Name */
      i18n_name?: Lark.I18nContent[]
      /** Multilingual description */
      i18n_description?: Lark.I18nContent[]
    }

    export interface CreateResponse {
      /** Rank Information */
      job_level?: Lark.JobLevel
    }

    export interface UpdateRequest {
      /** Rank Name */
      name?: string
      /** Rank Description */
      description?: string
      /** Rank Sort by. You can fill in a natural number value between 100-100000, SYSTEM will sort from small to large based on the value. If this field is not filled, it will be added to the end of the current rank column table by default (maximum value) */
      order?: number
      /** YesNoEnable */
      status?: boolean
      /** Multilingual Name */
      i18n_name?: Lark.I18nContent[]
      /** Multilingual description */
      i18n_description?: Lark.I18nContent[]
    }

    export interface UpdateResponse {
      /** Rank Information */
      job_level?: Lark.JobLevel
    }

    export interface GetResponse {
      /** Rank Information */
      job_level?: Lark.JobLevel
    }

    export interface ListQuery extends Pagination {
      /** Pass in the Hour field. You can query the rank information corresponding to the specified rank name. */
      name?: string
    }
  }

  export namespace JobFamily {
    export interface Methods {
      /**
       * Create sequence column
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_family/create
       */
      create(body: CreateRequest): Promise<CreateResponse>
      /**
       * Update series
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_family/update
       */
      update(job_family_id: string, body: UpdateRequest): Promise<UpdateResponse>
      /**
       * Get single sequence information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_family/get
       */
      get(job_family_id: string): Promise<GetResponse>
      /**
       * Get tenant sequence list
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_family/list
       */
      list(query?: ListQuery): Paginated<Lark.JobFamily>
      /**
       * * Delete sequence column
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_family/delete
       */
      delete(job_family_id: string): Promise<void>
    }

    export interface CreateRequest {
      /** Sequence columnName. 1-100 characters, supports Medium, English, and symbols */
      name: string
      /** Sequence columnDescription, Description sequence columnDetails information */
      description?: string
      /** Parent sequence column ID. Must match the value in the sequence column ID table of the tenant, corresponding to a unique sequence column name. */
      parent_job_family_id?: string
      /** YesNoEnable */
      status: boolean
      /** Multilingual Order Column Name */
      i18n_name?: Lark.I18nContent[]
      /** Multilingual description */
      i18n_description?: Lark.I18nContent[]
    }

    export interface CreateResponse {
      /** Sequence column information */
      job_family?: Lark.JobFamily
    }

    export interface UpdateRequest {
      /** Sequence columnName. 1-100 characters, supports Medium, English, and symbols */
      name?: string
      /** Sequence columnDescription, Description sequence columnDetails information */
      description?: string
      /** Parent sequence column ID. Must match the value in the sequence column ID table of the tenant, corresponding to a unique sequence column name. */
      parent_job_family_id?: string
      /** YesNoEnable */
      status?: boolean
      /** Multilingual Order Column Name */
      i18n_name?: Lark.I18nContent[]
      /** Multilingual description */
      i18n_description?: Lark.I18nContent[]
    }

    export interface UpdateResponse {
      /** Sequence column info after update */
      job_family?: Lark.JobFamily
    }

    export interface GetResponse {
      /** Sequence column information */
      job_family?: Lark.JobFamily
    }

    export interface ListQuery extends Pagination {
      /** Sequence columnName, pass Hour to this field. You can query the sequence column information corresponding to the specified sequence columnName */
      name?: string
    }
  }

  export namespace JobTitle {
    export interface Methods {
      /**
       * Get single job position information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_title/get
       */
      get(job_title_id: string): Promise<GetResponse>
      /**
       * Get tenant job position list
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/job_title/list
       */
      list(query?: Pagination): Paginated<Lark.JobTitle>
    }

    export interface GetResponse {
      /** Position information */
      job_title?: Lark.JobTitle
    }
  }

  export namespace WorkCity {
    export interface Methods {
      /**
       * Get single work city information
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/work_city/get
       */
      get(work_city_id: string): Promise<GetResponse>
      /**
       * Get tenant work city list
       * @see https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/work_city/list
       */
      list(query?: Pagination): Paginated<Lark.WorkCity>
    }

    export interface GetResponse {
      /** Work city information */
      work_city?: Lark.WorkCity
    }
  }
}

Internal.define({
  '/contact/v3/scopes': {
    GET: 'contact.scope.list',
  },
  '/contact/v3/users': {
    POST: 'contact.user.create',
    GET: { name: 'contact.user.list', pagination: { argIndex: 0 } },
  },
  '/contact/v3/users/{user_id}': {
    PATCH: 'contact.user.patch',
    GET: 'contact.user.get',
    DELETE: 'contact.user.delete',
    PUT: 'contact.user.update',
  },
  '/contact/v3/users/{user_id}/update_user_id': {
    PATCH: 'contact.user.updateUserId',
  },
  '/contact/v3/users/batch': {
    GET: 'contact.user.batch',
  },
  '/contact/v3/users/find_by_department': {
    GET: { name: 'contact.user.findByDepartment', pagination: { argIndex: 0 } },
  },
  '/contact/v3/users/batch_get_id': {
    POST: 'contact.user.batchGetId',
  },
  '/contact/v3/users/{user_id}/resurrect': {
    POST: 'contact.user.resurrect',
  },
  '/contact/v3/group': {
    POST: 'contact.group.create',
  },
  '/contact/v3/group/{group_id}': {
    PATCH: 'contact.group.patch',
    GET: 'contact.group.get',
    DELETE: 'contact.group.delete',
  },
  '/contact/v3/group/simplelist': {
    GET: { name: 'contact.group.simplelist', pagination: { argIndex: 0, itemsKey: 'grouplist' } },
  },
  '/contact/v3/group/member_belong': {
    GET: { name: 'contact.group.memberBelong', pagination: { argIndex: 0, itemsKey: 'group_list' } },
  },
  '/contact/v3/custom_attrs': {
    GET: { name: 'contact.customAttr.list', pagination: { argIndex: 0 } },
  },
  '/contact/v3/employee_type_enums': {
    POST: 'contact.employeeTypeEnum.create',
    GET: { name: 'contact.employeeTypeEnum.list', pagination: { argIndex: 0 } },
  },
  '/contact/v3/employee_type_enums/{enum_id}': {
    PUT: 'contact.employeeTypeEnum.update',
    DELETE: 'contact.employeeTypeEnum.delete',
  },
  '/contact/v3/departments': {
    POST: 'contact.department.create',
    GET: { name: 'contact.department.list', pagination: { argIndex: 0 } },
  },
  '/contact/v3/departments/{department_id}': {
    PATCH: 'contact.department.patch',
    PUT: 'contact.department.update',
    GET: 'contact.department.get',
    DELETE: 'contact.department.delete',
  },
  '/contact/v3/departments/{department_id}/update_department_id': {
    PATCH: 'contact.department.updateDepartmentId',
  },
  '/contact/v3/departments/unbind_department_chat': {
    POST: 'contact.department.unbindDepartmentChat',
  },
  '/contact/v3/departments/batch': {
    GET: 'contact.department.batch',
  },
  '/contact/v3/departments/{department_id}/children': {
    GET: { name: 'contact.department.children', pagination: { argIndex: 1 } },
  },
  '/contact/v3/departments/parent': {
    GET: { name: 'contact.department.parent', pagination: { argIndex: 0 } },
  },
  '/contact/v3/departments/search': {
    POST: { name: 'contact.department.search', pagination: { argIndex: 1 } },
  },
  '/contact/v3/unit': {
    POST: 'contact.unit.create',
    GET: { name: 'contact.unit.list', pagination: { argIndex: 0, itemsKey: 'unitlist' } },
  },
  '/contact/v3/unit/{unit_id}': {
    PATCH: 'contact.unit.patch',
    GET: 'contact.unit.get',
    DELETE: 'contact.unit.delete',
  },
  '/contact/v3/unit/bind_department': {
    POST: 'contact.unit.bindDepartment',
  },
  '/contact/v3/unit/unbind_department': {
    POST: 'contact.unit.unbindDepartment',
  },
  '/contact/v3/unit/list_department': {
    GET: { name: 'contact.unit.listDepartment', pagination: { argIndex: 0, itemsKey: 'departmentlist' } },
  },
  '/contact/v3/group/{group_id}/member/add': {
    POST: 'contact.group.member.add',
  },
  '/contact/v3/group/{group_id}/member/batch_add': {
    POST: 'contact.group.member.batchAdd',
  },
  '/contact/v3/group/{group_id}/member/simplelist': {
    GET: { name: 'contact.group.member.simplelist', pagination: { argIndex: 1, itemsKey: 'memberlist' } },
  },
  '/contact/v3/group/{group_id}/member/remove': {
    POST: 'contact.group.member.remove',
  },
  '/contact/v3/group/{group_id}/member/batch_remove': {
    POST: 'contact.group.member.batchRemove',
  },
  '/contact/v3/functional_roles': {
    POST: 'contact.functionalRole.create',
  },
  '/contact/v3/functional_roles/{role_id}': {
    PUT: 'contact.functionalRole.update',
    DELETE: 'contact.functionalRole.delete',
  },
  '/contact/v3/functional_roles/{role_id}/members/batch_create': {
    POST: 'contact.functionalRole.member.batchCreate',
  },
  '/contact/v3/functional_roles/{role_id}/members/scopes': {
    PATCH: 'contact.functionalRole.member.scopes',
  },
  '/contact/v3/functional_roles/{role_id}/members/{member_id}': {
    GET: 'contact.functionalRole.member.get',
  },
  '/contact/v3/functional_roles/{role_id}/members': {
    GET: { name: 'contact.functionalRole.member.list', pagination: { argIndex: 1, itemsKey: 'members' } },
  },
  '/contact/v3/functional_roles/{role_id}/members/batch_delete': {
    PATCH: 'contact.functionalRole.member.batchDelete',
  },
  '/contact/v3/job_levels': {
    POST: 'contact.jobLevel.create',
    GET: { name: 'contact.jobLevel.list', pagination: { argIndex: 0 } },
  },
  '/contact/v3/job_levels/{job_level_id}': {
    PUT: 'contact.jobLevel.update',
    GET: 'contact.jobLevel.get',
    DELETE: 'contact.jobLevel.delete',
  },
  '/contact/v3/job_families': {
    POST: 'contact.jobFamily.create',
    GET: { name: 'contact.jobFamily.list', pagination: { argIndex: 0 } },
  },
  '/contact/v3/job_families/{job_family_id}': {
    PUT: 'contact.jobFamily.update',
    GET: 'contact.jobFamily.get',
    DELETE: 'contact.jobFamily.delete',
  },
  '/contact/v3/job_titles/{job_title_id}': {
    GET: 'contact.jobTitle.get',
  },
  '/contact/v3/job_titles': {
    GET: { name: 'contact.jobTitle.list', pagination: { argIndex: 0 } },
  },
  '/contact/v3/work_cities/{work_city_id}': {
    GET: 'contact.workCity.get',
  },
  '/contact/v3/work_cities': {
    GET: { name: 'contact.workCity.list', pagination: { argIndex: 0 } },
  },
})
