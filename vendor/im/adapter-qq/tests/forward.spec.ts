/**
 * Decoding of QQ official-bot merged-forward dumps (`[Group chat’sChatRecord]\n=== Message 1 ===\n…`) into native Satori
 * `<forward>` elements, including embedded media (`<img>`, `<video>`, `<audio>`, `<file>`), nested forwards,
 * quoted replies, `GROUP_MESSAGE_CREATE` leading mentions, `message_type: 102` elements, and quoted dumps.
 */
import {readFileSync} from 'node:fs'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {Context} from '@deepseek-ai/cordis'
import Http from '@deepseek-ai/cordis-plugin-http'
import {Satori, type Session} from '@deepseek-ai/cordis-plugin-im-core'
import {normalize, toText, type Element, type Tag} from '@deepseek-ai/satori-element'
import QQBot, {
  Config,
  FORWARD_INDENT_LIMIT,
  parseForwardAttachment,
  parseForwardDump,
  splitForwardContent,
  type GatewayDispatch,
  type QQConfig,
} from '@deepseek-ai/cordis-plugin-im-adapter-qq'

const SELF_ID = '3404886050704567073'
const SELF_UNION = '9210BCC6199FD6F694EF11F55C88DF78'
const GROUP_OPENID = 'B2C3D4E5F6A1B2C3D4E5F6A1B2C3D4E5'
const GROUP_MEMBER = 'A1B2C3D4E5F6A1B2C3D4E5F6A1B2C3D4'

const contexts: Context[] = []

afterEach(async () => {
  for (const ctx of contexts.splice(0)) await ctx.fiber.dispose()
})

async function mount() {
  const ctx = new Context()
  contexts.push(ctx)
  await ctx.plugin(Http)
  await ctx.plugin(Satori)
  ctx.on('http/fetch', () => {
    throw new Error('unexpected network request')
  })
  const config = Config({ appId: '102106848', secret: 'secret', transport: 'none' } as QQConfig)
  await ctx.plugin(QQBot, config)
  const bot = ctx.bots[0] as QQBot
  bot.selfId = SELF_ID
  bot.unionOpenid = SELF_UNION
  bot.user = { id: SELF_ID, name: 'TestsBots', isBot: true }
  vi.spyOn(bot, 'acknowledgeInteraction').mockImplementation(async () => {})
  return { ctx, bot }
}

function collection(content: Element, tag: Tag): Element[] {
  const found: Element[] = []
  const walk = (node: Element) => {
    if (node.type === tag) found.push(node)
    for (const child of node.children) walk(child)
  }
  walk(content)
  return found
}

function attrs(element: Element | undefined): Record<string, unknown> {
  return (element?.attrs ?? {}) as Record<string, unknown>
}

function messageOf(sessions: Session[]) {
  expect(sessions).toHaveLength(1)
  expect(sessions[0]!.type).toBe('message')
  return sessions[0]!.message!
}

function groupMessageFrame(content: string, extra: Record<string, unknown> = {}): GatewayDispatch {
  return {
    op: 0,
    s: 10,
    t: 'GROUP_MESSAGE_CREATE',
    id: 'GROUP_MESSAGE_CREATE:fwd',
    d: {
      id: 'ROBOT1.0_forward_1',
      content,
      group_openid: GROUP_OPENID,
      author: { member_openid: GROUP_MEMBER, username: 'Xiao Ming', member_role: 'member' },
      timestamp: '2026-07-21T10:00:00+08:00',
      ...extra,
    },
  }
}

describe('QQ merged-forward parser', () => {
  it('parses attachment lines for images, GIFs, videos, audio, files and URL-less files', () => {
    expect(parseForwardAttachment(
      'Type:Image filename:photo.jpg Size:1080x1920 size:256.5KB URL:https://multimedia.nt.qq.com.cn/img?id=1',
    )).toEqual({
      kind: 'image',
      name: 'photo.jpg',
      width: 1080,
      height: 1920,
      size: Math.round(256.5 * 1024),
      url: 'https://multimedia.nt.qq.com.cn/img?id=1',
    })

    expect(parseForwardAttachment(
      'Type:animated image filename:sticker.gif Size:122x130 size:313.2KB URL:https://multimedia.nt.qq.com.cn/gif?id=2',
    )).toMatchObject({ kind: 'image', name: 'sticker.gif', width: 122, height: 130 })

    expect(parseForwardAttachment(
      'Type:video filename:clip.mp4 size:12.5MB URL:https://multimedia.nt.qq.com.cn/vid?id=3',
    )).toEqual({
      kind: 'video',
      name: 'clip.mp4',
      size: Math.round(12.5 * 1024 * 1024),
      url: 'https://multimedia.nt.qq.com.cn/vid?id=3',
    })

    expect(parseForwardAttachment(
      'Type:voice filename:voice.wav size:42B URL:https://multimedia.nt.qq.com.cn/aud?id=4',
    )).toEqual({
      kind: 'audio',
      name: 'voice.wav',
      size: 42,
      url: 'https://multimedia.nt.qq.com.cn/aud?id=4',
    })

    expect(parseForwardAttachment('Type:file filename:report final (v2).pdf size:2.0GB')).toEqual({
      kind: 'file',
      name: 'report final (v2).pdf',
      size: 2 * 1024 * 1024 * 1024,
    })

    expect(parseForwardAttachment('filename:no-type.txt')).toBeUndefined()
  })

  it('rejects plain text that lacks QQ forward structure or markers', () => {
    expect(parseForwardDump('Normal chat message')).toBeUndefined()
    expect(parseForwardDump('=== Message 1 ===\n[Message Content] no title')).toBeUndefined()
    expect(parseForwardDump('[Group chat history]\n=== Message 1 ===\nPlain text with no field markers')).toBeUndefined()
    expect(splitForwardContent('regular text before [Group chat history]\n=== Message 1 ===\n[Message Content] Hello!')).toBeUndefined()
  })

  it('decodes a GROUP_MESSAGE_CREATE merged forward with media, multiline body, quotes and URL-less files', async () => {
    const { bot } = await mount()
    const dump = [
      '[Group Chat History]',
      '=== Message 1 ===',
      '[Message Content] <attachmentType="image/jpeg",attachmentIndex=0,description="***+WbvueJh10ifQ==">',
      '[Sender] Alice',
      '[Attachments1] Type:image filename:a.jpg Size:800x600 size:120KB URL:https://example.com/a.jpg',
      '',
      '=== Message 2 ===',
      '[Message Content] First line',
      'Second line',
      '[Sender] Bob',
      '[Related Message]',
      '--- Item 1 ---',
      '    [Message Content] Quoted original text',
      '    [Sender] Alice',
      '    [Message Type] Quoted Message',
      '',
      '=== Message 3 ===',
      '[Message Content] <faceType=6,faceId="0",ext="***=">',
      '[Sender] Carol',
      '[Attachments1] Type:gif filename:dance.gif Size:120x120 size:80KB URL:https://example.com/dance.gif',
      '[Attachments2] Type:video filename:demo.mp4 size:3.5MB URL:https://example.com/demo.mp4',
      '[Attachments3] Type:file filename:archive.zip size:5MB URL:https://example.com/archive.zip',
      '[Attachments4] Type:file filename:missing-url.bin size:1KB',
      '',
      '=== Message 4 ===',
      `[Message Content] Mention <@${SELF_UNION}> should not count as a direct mention`,
      '[Sender] Dave',
    ].join('\n')

    const message = messageOf(await bot.decodeDispatch(groupMessageFrame(dump, {
      message_scene: { ext: ['msg_idx=REFIDX_FWD_1=='] },
    })))

    // Mentions inside a forwarded transcript must not mark the outer message as addressing the bot.
    expect(message.mentions.self).toBe(false)

    const forwards = collection(message.content, 'forward')
    expect(forwards).toHaveLength(1)
    expect(attrs(forwards[0]).id).toBe('REFIDX_FWD_1==')

    const images = collection(forwards[0]!, 'img')
    expect(images.map(el => attrs(el))).toEqual([
      { src: 'https://example.com/a.jpg', alt: 'a.jpg', width: 800, height: 600 },
      { src: 'https://example.com/dance.gif', alt: 'dance.gif', width: 120, height: 120 },
    ])
    expect(attrs(collection(forwards[0]!, 'video')[0])).toEqual({
      src: 'https://example.com/demo.mp4',
      name: 'demo.mp4',
    })
    expect(attrs(collection(forwards[0]!, 'file')[0])).toEqual({
      src: 'https://example.com/archive.zip',
      name: 'archive.zip',
      size: 5 * 1024 * 1024,
    })

    const rendered = toText(message.content)
    expect(rendered).toContain('[Group Chat History]')
    expect(rendered).toContain('Alice: [image: a.jpg]')
    expect(rendered).toContain('Bob: [Reply Alice: Quoted original text] First line\nSecond line')
    expect(rendered).toContain('[file: missing-url.bin]')
    expect(rendered).not.toContain('<attachmentType=')
    expect(rendered).not.toContain('<faceType=6,')
    // Tree must pass Satori vocabulary normalization cleanly.
    expect(() => normalize(message.content)).not.toThrow()
  })

  it('preserves leading bot mentions before a merged-forward dump in GROUP_MESSAGE_CREATE', async () => {
    const { bot } = await mount()
    const dump = `<@${SELF_UNION}> [Group chat history]\n=== Message 1 ===\n[Message Content] Summarize for me\n[Sender] Xiao Ming`
    const message = messageOf(await bot.decodeDispatch(groupMessageFrame(dump)))

    expect(message.mentions.self).toBe(true)
    expect(collection(message.content, 'at').map(el => attrs(el))).toEqual([{ type: 'user', id: SELF_UNION }])
    expect(collection(message.content, 'forward')).toHaveLength(1)
    expect(toText(message.content)).toContain('Xiao Ming: Summarize for me')
  })

  it('decodes nested merged forwards and caps indentation at FORWARD_INDENT_LIMIT', async () => {
    const { bot } = await mount()
    const levels: string[] = [
      '[Top-level Chat History]',
      '=== Message 1 ===',
      '[Message Content] [Layer 2 chat history]',
      '[Sender] Alice',
      '[Message Type] Forwarded Message',
      '[Related Message]',
    ]
    for (let depth = 0; depth <= FORWARD_INDENT_LIMIT + 1; depth += 1) {
      const pad = '    '.repeat(depth)
      const bodyPad = '    '.repeat(depth + 1)
      levels.push(`${pad}--- Item 1 ---`)
      if (depth < FORWARD_INDENT_LIMIT + 1) {
        levels.push(`${bodyPad}[Message Content] [Layer ${depth + 3} chat history]`)
        levels.push(`${bodyPad}[Sender] User${depth}`)
        levels.push(`${bodyPad}[Message Type] Merge forward message`)
        levels.push(`${bodyPad}[Related Message]`)
      } else {
        levels.push(`${bodyPad}[Message Content] deepest message`)
        levels.push(`${bodyPad}[Sender] Leaf`)
      }
    }

    const message = messageOf(await bot.decodeDispatch(groupMessageFrame(levels.join('\n'))))
    const forwards = collection(message.content, 'forward')
    expect(forwards).toHaveLength(1)
    const rendered = toText(forwards[0]!)
    expect(rendered).toContain('[Merge forward: Layer 2 chat history]')
    const leafLine = rendered.split('\n').find(line => line.includes('Leaf: deepest message'))
    expect(leafLine).toBe(`${'  '.repeat(FORWARD_INDENT_LIMIT)}Leaf: deepest message`)
  })

  it('handles msg_elements message_type 102 with content, deduplicating content-only mirrors and keeping bare refs', async () => {
    const { bot } = await mount()

    // Case 1: content already has the dump and msg_elements[0] is a bare 102 mirror carrying the id.
    const mirrored = messageOf(await bot.decodeDispatch(groupMessageFrame(
      '[Group Chat History]\n=== Message 1 ===\n[Message Content] hello\n[Sender] A',
      { msg_elements: [{ message_type: 102, msg_idx: 'REFIDX_102_ID' }] },
    )))
    expect(collection(mirrored.content, 'forward')).toHaveLength(1)
    expect(attrs(collection(mirrored.content, 'forward')[0]).id).toBe('REFIDX_102_ID')

    // Case 2: dump carried inside msg_elements[message_type=102].content without title line.
    const inElem = messageOf(await bot.decodeDispatch(groupMessageFrame(' ', {
      msg_elements: [{
        message_type: 102,
        msg_idx: 'REFIDX_102_BODY',
        content: '=== Message 1 ===\n[Message Content] from element Decode\n[Sender] B',
      }],
    })))
    const fwds = collection(inElem.content, 'forward')
    expect(fwds).toHaveLength(1)
    expect(attrs(fwds[0]).id).toBe('REFIDX_102_BODY')
    expect(toText(fwds[0]!)).toContain('B: from element Decode')

    // Case 3: bare message_type 102 with no dump content falls back to an empty <forward id>.
    const bare = messageOf(await bot.decodeDispatch(groupMessageFrame(' ', {
      msg_elements: [{ message_type: 102, msg_idx: 'REFIDX_102_BARE' }],
    })))
    expect(collection(bare.content, 'forward')).toHaveLength(1)
    expect(collection(bare.content, 'forward')[0]!.children).toHaveLength(0)
    expect(attrs(collection(bare.content, 'forward')[0]).id).toBe('REFIDX_102_BARE')
  })

  it('decodes quoted merged forwards into <forward> while keeping single quoted reply chains as phrasing', async () => {
    const { bot } = await mount()

    // Fixture `group-at-message-quote.json`: multi-entry titleless quoted Chat logs → <forward>.
    const fixtureFile = new URL('./fixtures/group-at-message-quote.json', import.meta.url)
    const fixture = JSON.parse(readFileSync(fixtureFile, 'utf8')) as GatewayDispatch
    const quotedFixtureMsg = messageOf(await bot.decodeDispatch(fixture))
    const quoteFwds = collection(quotedFixtureMsg.quote!.content!, 'forward')
    expect(quoteFwds).toHaveLength(1)
    expect(attrs(quoteFwds[0]).id).toBe('TMP_bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')
    expect(toText(quoteFwds[0]!)).toContain("Today's study plan is complete")

    // Quoted reply-to-a-merged-forward wrapper (`[Message Content] [Group chat history]` + `[Related Message]`) → unwrapped <forward>.
    const quotedForwardReply = messageOf(await bot.decodeDispatch(groupMessageFrame('Check this', {
      message_scene: { ext: ['ref_msg_idx=TMP_QUOTED_FWD'] },
      msg_elements: [{
        message_type: 103,
        content: [
          '=== Message 1 ===',
          '[Message Content] [Group chat history]',
          '[Message Type] Quoted Message',
          '[Related Message]',
          '--- Item 1 ---',
          '    [Message Content] Internal Message',
          '    [Sender] QQUser',
          '--- Item 2 ---',
          '    [Sender] QQUser',
          '    [Attachments1] Type:Image filename:pic.jpg Size:200x200 size:10KB URL:https://example.com/pic.jpg',
        ].join('\n'),
      }],
    })))
    const unwrappedFwds = collection(quotedForwardReply.quote!.content!, 'forward')
    expect(unwrappedFwds).toHaveLength(1)
    expect(collection(unwrappedFwds[0]!, 'img')).toHaveLength(1)
    expect(toText(unwrappedFwds[0]!)).toContain('[Group chat history]')
    expect(toText(unwrappedFwds[0]!)).toContain('QQUser: Internal Message')

    // Single quoted reply chain (`=== Message 1 ===` + `[Message Type] Quoted Message` + nested `--- Item 1 ---`) → phrasing, not <forward>.
    const replyChain = messageOf(await bot.decodeDispatch(groupMessageFrame('agree', {
      message_scene: { ext: ['ref_msg_idx=TMP_REPLY_CHAIN'] },
      msg_elements: [{
        message_type: 103,
        content: [
          '=== Message 1 ===',
          '[Message Content] Leave the commands to the LLM',
          '[Message Type] Quoted Message',
          '[Related Message]',
          '--- Item 1 ---',
          '    [Message Content] Who uses commands, anyway?',
          '    [Message Type] Quoted Message',
        ].join('\n'),
      }],
    })))
    expect(collection(replyChain.quote!.content!, 'forward')).toHaveLength(0)
    expect(toText(replyChain.quote!.content!)).toBe('[Reply Who uses commands, anyway?] Leave the commands to the LLM')
  })
})
