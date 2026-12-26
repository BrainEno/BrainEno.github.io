/**
 * Copyright © 2026 BrainEno. 保留所有权利。
 *
 * 本文件及其包含的代码、设计和逻辑均为 BrainEno 的原创作品。
 * 未经作者明确书面授权，禁止复制、修改、分发或用于其他项目。
 *
 * 授权申请：nodeman24@outlook.com
 * 详见：LICENSE, TERMS.md
 */
import type { PortfolioContent } from "./types";

/**
 * Site content for BrainEno (https://BrainEno.github.io).
 *
 * Used directly by the static build unless `content/published.json` is present
 * to override it. Every field the site renders is spelled out here in both
 * languages (`zh` Simplified Chinese and `en` English) at matching density.
 */
export const defaultContent: PortfolioContent = {
  version: 2,
  identity: {
    name: "BrainEno",
    siteName: { zh: "BrainEno", en: "BrainEno" },
    pageTitle: { zh: "BrainEno", en: "BrainEno" },
    description: {
      zh: "BrainEno — 独立开发者与界面设计师，以工程与审美打磨数字产品。",
      en: "BrainEno — independent developer and interface designer crafting digital products with engineering precision and taste.",
    },
    defaultLanguage: "zh",
  },
  navigation: {
    intro: { zh: "简介", en: "Intro" },
    works: { zh: "作品", en: "Works" },
    capabilities: { zh: "擅长", en: "Craft" },
    method: { zh: "方式", en: "Method" },
    contact: { zh: "联系", en: "Contact" },
  },
  hero: {
    headlines: [
      { zh: "前端工程", en: "Web Performance" },
      { zh: "原生应用", en: "Flutter" },
      { zh: "全栈开发", en: "Full Stack" },
    ],
    image: {
      src: "/images/headline.png",
      alt: { zh: "人物主视觉", en: "Portrait artwork" },
    },
  },
  intro: {
    heading: { zh: "简介", en: "Intro" },
    portrait: {
      src: "/images/profilephoto.jpg",
      alt: { zh: "BrainEno 肖像", en: "BrainEno portrait" },
    },
    portraitCredit: { zh: "BrainEno", en: "BrainEno" },
    primaryText: {
      zh: "BrainEno，独立开发者与界面设计师。在做文档、音频和内容发布工具，常用的技术包括 TypeScript、Python 和 Flutter。ScribeForge、Elysium Player 以及一些网页实验的代码和记录放在 GitHub。",
      en: "BrainEno, independent developer and interface designer. I build tools for documents, audio and publishing, mostly with TypeScript, Python and Flutter. Code and notes for ScribeForge, Elysium Player and smaller web experiments are on GitHub.",
    },
    gallery: [
      {
        src: "/images/game-expressionist-room.jpg",
        alt: { zh: "表现主义房间", en: "Expressionist room" },
      },
      {
        src: "/images/game-collage-classroom.jpg",
        alt: { zh: "拼贴教室", en: "Collage classroom" },
      },
      {
        src: "/images/game-painted-threshold.jpg",
        alt: { zh: "画框里的走廊", en: "Painted threshold" },
      },
      {
        src: "/images/game-paper-tear.jpg",
        alt: { zh: "窗帘后的纸面", en: "A tear in the curtain" },
      },
      {
        src: "/images/game-papercut-yard.jpg",
        alt: { zh: "剪纸庭院", en: "Papercut courtyard" },
      },
      {
        src: "/images/game-giant-door.jpg",
        alt: { zh: "失真的走廊", en: "Distorted corridor" },
      },
    ],
    accentImages: [
      {
        src: "/images/game-window-cross.jpg",
        alt: { zh: "窗格光影", en: "Window-grid shadows" },
      },
      {
        src: "/images/game-papercut-corridor.jpg",
        alt: { zh: "剪纸走廊", en: "Papercut corridor" },
      },
    ],
    secondaryText: {
      zh: "我偏好能在本地运行、让使用者掌握数据的工具。这里收录一些项目、界面和实验；公开仓库与后续更新放在 GitHub，私有项目仅展示介绍与预览。",
      en: "I prefer tools that can run locally and leave data with the people using them. This site collects selected projects, interfaces and experiments; public repositories and updates live on GitHub, while private projects are presented through notes and previews.",
    },
  },
  works: {
    heading: { zh: "精选作品", en: "Selected Works" },
    period: "2026",
    tv: {
      src: "/images/tv2.webp",
      alphaSrc: "/images/tv2-alpha.webp",
      width: 1536,
      height: 1024,
      // Exact opening of the alpha cutout in `tv2-alpha.webp`
      // (x 655–821 / 1536, y 670–791 / 1024). When idle or past the works list,
      // `tv2.webp` renders untouched with zero overlay; only while a work is
      // active does `.tv-screen` sit *underneath* `tv2-alpha.webp` (bleeding
      // slightly under the opaque recessed bezel so no seam can ever appear).
      screen: { top: 65.4, left: 42.62, width: 10.92, height: 11.98 },
    },
    items: [
      // `year` holds the repository start date or project date label; `credit`
      // holds the stack shown after the separator.
      {
        id: "red-room-link",
        title: { zh: "红房间连连看", en: "The Red Room Link" },
        year: "2026.12.08",
        credit: { zh: "React · TypeScript · Tauri · PWA", en: "React · TypeScript · Tauri · PWA" },
        updatedAt: "2026-12-24",
        image: {
          src: "/images/works/red-room-link-poster.webp",
          alt: {
            zh: "红房间连连看的角色配对主棋盘界面",
            en: "The Red Room Link character-matching board in play",
          },
        },
        video: {
          src: "/videos/red-room-link-film.mp4",
          previewSrc: "/videos/red-room-link-film.mp4",
          poster: "/images/works/red-room-link-poster.webp",
        },
        url: "https://github.com/BrainEno/lynchian-character-match-game",
        liveUrl: "https://lynch-match.netlify.app",
        isPrivate: false,
        description: {
          zh: "以大卫·林奇作品氛围为灵感的跨平台角色主题小游戏合集。包含 50 关连连看主线（13 种棋盘机制与 70 位角色）、档案指认、红房间翻牌、一桩命案推理与每日梦境挑战，支持 Web（PWA 离线）、Tauri 2 桌面端与移动端。",
          en: "A cross-platform mini-game collection inspired by the atmosphere of David Lynch's films and Twin Peaks. Features a 50-stage tile-matching campaign across 13 board mechanics and 70 characters, dossier quizzes, Red Room memory tables, 3-clue murder mysteries, and daily dreams — running offline as a PWA, Tauri 2 desktop app, and mobile build.",
        },
        detailImages: [{
          src: "/images/works/red-room-link-detail.webp",
          alt: {
            zh: "红房间连连看的首页模式总览与收藏入口",
            en: "The Red Room Link home menu showing all game modes",
          },
        }],
      },
      {
        id: "sureshot-archive",
        title: { zh: "SureShot Archive", en: "SureShot Archive" },
        year: "2026",
        credit: {
          zh: "Astro · Three.js · Notion · SQLite",
          en: "Astro · Three.js · Notion · SQLite",
        },
        image: {
          src: "/images/works/sureshot-archive.jpg",
          alt: {
            zh: "SureShot Archive 项目预览",
            en: "SureShot Archive project preview",
          },
        },
        video: {
          src: "/videos/sureshot-archive-video.mp4",
          poster: "/images/works/sureshot-archive.jpg",
        },
        url: "https://sureshot-arch.netlify.app/",
        liveUrl: "https://sureshot-arch.netlify.app/",
        isPrivate: true,
        description: {
          zh: "将 Notion 内容转化为中英双语出版物的定制站点。前台以霓虹、丝绒与雕像构成的空间叙事切入文章、主题与归档检索；后台负责 Notion 同步、SQLite 缓存与静态/SSR 双模式部署。",
          en: "A bespoke bilingual publishing system transforming Notion content into a website. A spatial red room of neon, velvet curtains, and a marble statue opens into articles, topics, archive, and search, backed by Notion sync, SQLite caching, and Node SSR or static snapshot deployment.",
        },
        detailImages: [
          {
            src: "/images/works/sureshot-archive-detail.jpg",
            alt: {
              zh: "SureShot Archive 项目画面 02",
              en: "SureShot Archive project frame 02",
            },
          },
        ],
      },
      {
        id: "elysium-player",
        title: { zh: "Elysium Player", en: "Elysium Player" },
        year: "2026.04.22",
        credit: { zh: "Flutter · Dart · 本地优先", en: "Flutter · Dart · Local-first" },
        updatedAt: "2026-11-20",
        image: {
          src: "/images/works/lyric-forge-ktv-poster.webp",
          alt: { zh: "沿河灯火的歌词校对界面", en: "Lyric editor for Riverside Lights" },
        },
        video: {
          src: "/videos/lyric-forge-ktv-film.mp4",
          previewSrc: "/videos/lyric-forge-ktv-film.mp4",
          poster: "/images/works/lyric-forge-ktv-poster.webp",
        },
        url: "https://github.com/BrainEno/ElysiumPlayer",
        isPrivate: false,
        description: {
          zh: "本地优先的 KTV 歌词编排与伴唱桌面应用：提供本地工程管理、逐字时间轴打轴与伴奏对齐，单机离线运行，无需服务端依赖。",
          en: "A local-first desktop KTV authoring and accompaniment studio: local project workspace, syllable-level lyric timing, and backing-track sync running entirely offline with zero server dependency.",
        },
        detailImages: [{
          src: "/images/works/lyric-forge-ktv-detail.webp",
          alt: { zh: "Elysium Player 的本地工程列表", en: "Local projects in Elysium Player" },
        }],
      },
      {
        id: "book-management-system",
        title: {
          zh: "book-management-system",
          en: "book-management-system",
        },
        year: "—",
        credit: {
          zh: "私有系统 · 演示整理中",
          en: "Private suite · Walkthrough in progress",
        },
        image: {
          src: "/images/works/book-management-system-placeholder.svg",
          alt: {
            zh: "book-management-system 占位预览",
            en: "book-management-system placeholder preview",
          },
        },
        url: "",
        isPrivate: true,
        description: {
          zh: "私有图书管理系统。聚焦馆藏编目、借阅流转与后台运维场景的定制化应用；当前为阶段性预览，完整功能演示视频正在整理剪辑中。",
          en: "A private book management system tailored for cataloguing, circulation workflows, and back-office operations. A placeholder preview is shown while an edited walkthrough video is being prepared.",
        },
        detailImages: [],
      },
      {
        id: "no-wave",
        title: { zh: "no-wave", en: "no-wave" },
        year: "2026.10.24",
        credit: { zh: "TypeScript · pnpm · 全栈架构", en: "TypeScript · pnpm · Full-Stack" },
        image: {
          src: "/images/no-wave1.webp",
          alt: { zh: "no-wave 视觉预览", en: "no-wave repository" },
        },
        url: "https://github.com/BrainEno/no-wave",
        isPrivate: false,
        description: {
          zh: "自托管的全栈内容发布系统与后端 API（同时为 nowave-mobile 提供数据服务）。基于 pnpm Workspace 构建，前后端共享领域模型与端到端类型契约，配套严格的静态检查与增量构建流水线。",
          en: "A self-hosted full-stack publishing platform and API backend powering nowave-mobile. Structured as a pnpm workspace monorepo with shared domain models, end-to-end type contracts, strict static verification, and incremental builds.",
        },
        detailImages: [],
      },
      {
        id: "scribeforge",
        title: { zh: "ScribeForge", en: "ScribeForge" },
        year: "2026.10.02",
        credit: { zh: "Python · Flutter · 扫描书 OCR", en: "Python · Flutter · Book OCR" },
        updatedAt: "2026-11-20",
        image: {
          src: "/images/works/scribeforge-poster.webp",
          alt: { zh: "扫描书的双路 OCR 人工复核界面", en: "Manual review of two OCR readings" },
        },
        video: {
          src: "/videos/scribeforge-film.mp4",
          previewSrc: "/videos/scribeforge-film.mp4",
          poster: "/images/works/scribeforge-poster.webp",
        },
        url: "https://github.com/BrainEno/ScribeForge",
        isPrivate: false,
        description: {
          zh: "面向扫描书籍的本地电子书整理工作台。在桌面端导入 PDF，通过双路 OCR 交叉比对并逐页人工裁决差异，修订后直接导出排版洁净的 EPUB。",
          en: "A local desktop workbench that turns scanned books into clean EPUBs: import a PDF, adjudicate disagreements between two OCR passes page by page, and export the corrected edition directly.",
        },
        detailImages: [{
          src: "/images/works/scribeforge-detail.webp",
          alt: { zh: "ScribeForge 书籍工作区", en: "ScribeForge book workspace" },
        }],
      },
      {
        id: "nowave-mobile",
        title: { zh: "nowave-mobile", en: "nowave-mobile" },
        year: "2025.01.17",
        credit: { zh: "Flutter · Dart · 编辑式阅读", en: "Flutter · Dart · Editorial reading" },
        updatedAt: "2026-11-20",
        image: {
          src: "/images/works/flutter-blog/cover.webp",
          alt: {
            zh: "No Wave 移动客户端：iPhone 首页中的最新文章",
            en: "No Wave mobile: the latest article on the iPhone home screen",
          },
        },
        video: {
          src: "/videos/flutter-blog-film.mp4",
          previewSrc: "/videos/flutter-blog-film.mp4",
          poster: "/images/works/flutter-blog-poster.webp",
        },
        url: "https://github.com/BrainEno/nowave-mobile",
        isPrivate: false,
        description: {
          zh: "no-wave 的跨平台移动客户端。沿用纸墨风格的编辑式阅读排版，支持离线缓存、本地草稿、收藏标签与全文检索，并完整适配系统深浅色与动态字号。",
          en: "The cross-platform mobile client for no-wave, set in paper-and-ink editorial typography with offline caching, on-device drafts, bookmarks, tags, full-text search, and full system theme and type-scale fidelity.",
        },
        detailImages: [
          { src: "/images/works/flutter-blog/feed.webp", alt: { zh: "iPhone 首页：最新文章列表与首篇封面", en: "iPhone feed with the latest articles and lead cover" } },
          { src: "/images/works/flutter-blog/reader.webp", alt: { zh: "《Notes on Moving Water》的标题、作者与朗读工具", en: "Notes on Moving Water with its author, cover and read-aloud controls" } },
          { src: "/images/works/flutter-blog/reading.webp", alt: { zh: "滚动后的文章正文、篇末标记与相关阅读", en: "Scrolled article text, end mark and related reading" } },
        ],
      },
      {
        id: "book-desk",
        title: { zh: "book-desk", en: "book-desk" },
        year: "2026.09.29",
        credit: { zh: "C# · .NET · 桌面软件", en: "C# · .NET · Desktop Suite" },
        updatedAt: "2026-11-20",
        image: {
          src: "/images/works/win7-book-management-poster.webp",
          alt: { zh: "BOOK DESK 图书档案与库存检索", en: "Book records in BOOK DESK" },
        },
        video: {
          src: "/videos/win7-book-management-film.mp4",
          previewSrc: "/videos/win7-book-management-film.mp4",
          poster: "/images/works/win7-book-management-poster.webp",
        },
        url: "https://github.com/BrainEno/book-desk",
        isPrivate: false,
        description: {
          zh: "专为老旧 Windows 7 书店环境打造的离线进销存桌面软件（BOOK DESK）。基于 WinForms 与本地 SQLite，一站式完成书目检索、采购入库、销售登记与日常经营报表。",
          en: "BOOK DESK — an offline WinForms and SQLite inventory suite engineered specifically for legacy Windows 7 bookstores: catalogue lookup, purchasing, sales recording, and daily business reports in one calm desktop shell.",
        },
        detailImages: [{
          src: "/images/works/win7-book-management-detail.webp",
          alt: { zh: "BOOK DESK 经营工作台", en: "BOOK DESK dashboard" },
        }],
      },
    ],
  },
  capabilities: {
    kicker: { zh: "擅长领域", en: "Capabilities" },
    heading: { zh: "我擅长什么", en: "What I build" },
    headingDisplay: "What I",
    headingAccent: "craft",
    lead: {
      zh: "设计、动效和代码一般都自己做。页面看着舒服，在手机、离线和老设备上也能正常用。",
      en: "I handle design, motion, and code myself — clean interfaces that still work offline, on mobile, and on older machines.",
    },
    items: [
      {
        id: "web-motion",
        title: { zh: "网站与交互动效", en: "Web & Motion" },
        subtitle: { zh: "流畅、轻量", en: "Fast & lightweight" },
        summary: {
          zh: "做静态站、滚动交互和轻量 WebGL。加载快、不掉帧，键盘也能正常操作。",
          en: "Static sites, scroll interactions, and lightweight WebGL. Fast load times, smooth frames, and keyboard support.",
        },
        deliverables: [
          { zh: "可直接部署的静态站点与源码", en: "Deployable static site & source" },
          { zh: "动效参数与减弱动态降级", en: "Motion timing & reduced-motion fallback" },
          { zh: "60fps 滚动与轻量 3D 场景", en: "60fps scroll & lightweight 3D scenes" },
        ],
        fit: {
          zh: "个人主页、作品集、项目展示页",
          en: "Personal sites, portfolios, project pages",
        },
        boundary: {
          zh: "不接大型 3D 引擎或重度游戏项目",
          en: "No heavy 3D engines or full game pipelines",
        },
        plateCaption: {
          zh: "FIG.01 — CUBIC-BEZIER(0.16, 1, 0.3, 1)",
          en: "FIG.01 — CUBIC-BEZIER(0.16, 1, 0.3, 1)",
        },
        stack: ["TypeScript", "Next.js", "Astro", "GSAP", "Three.js"],
        proofLabel: { zh: "查看 SureShot Archive", en: "View SureShot Archive" },
        workId: "sureshot-archive",
      },
      {
        id: "native-flutter",
        title: { zh: "桌面与移动端应用", en: "Desktop & Mobile · Flutter" },
        subtitle: { zh: "一套代码跑多端", en: "One codebase, multiple screens" },
        summary: {
          zh: "用 Flutter 做阅读、音频和效率类客户端。支持离线缓存、本地草稿、系统深浅色和动态字号。",
          en: "Flutter apps for reading, audio, and utilities — offline caching, local drafts, system theme, and dynamic type.",
        },
        deliverables: [
          { zh: "iOS / Android / 桌面端代码库", en: "iOS, Android & desktop codebase" },
          { zh: "离线缓存与本地草稿", en: "Offline cache & local drafts" },
          { zh: "深浅色与字号缩放适配", en: "System theme & font-scale support" },
        ],
        fit: {
          zh: "阅读器、写作工具、音频与个人软件",
          en: "Readers, writing tools, audio & personal apps",
        },
        boundary: {
          zh: "私有硬件 SDK 需求需先评估文档",
          en: "Proprietary hardware SDKs scoped first",
        },
        plateCaption: {
          zh: "FIG.02 — ONE CODEBASE / THREE SURFACES",
          en: "FIG.02 — ONE CODEBASE / THREE SURFACES",
        },
        stack: ["Flutter", "Dart", "SQLite"],
        proofLabel: { zh: "查看 nowave-mobile", en: "View nowave-mobile" },
        workId: "nowave-mobile",
      },
      {
        id: "local-first-systems",
        title: { zh: "全栈与本地工具", en: "Full-Stack & Local Tools" },
        subtitle: { zh: "数据留在本地", en: "Data stays local" },
        summary: {
          zh: "做自托管的前后端站点，也做不依赖云端的桌面工具，文件和数据直接存在本地硬盘。",
          en: "Self-hosted web apps and offline desktop tools where files and data stay on your own disk.",
        },
        deliverables: [
          { zh: "自托管后端接口与类型定义", en: "Self-hosted API & shared types" },
          { zh: "SQLite 本地存储与离线流程", en: "SQLite storage & offline workflows" },
          { zh: "构建与静态检查脚本", en: "Build & check scripts" },
        ],
        fit: {
          zh: "文档整理、个人资料库、本地内部工具",
          en: "Document tools, archives, local internal tools",
        },
        boundary: {
          zh: "不做多区域高并发云端运维",
          en: "No multi-region high-concurrency cloud ops",
        },
        plateCaption: {
          zh: "FIG.03 — DEVICE AT THE CENTER",
          en: "FIG.03 — DEVICE AT THE CENTER",
        },
        stack: ["TypeScript", "Python", "Node.js", "SQLite"],
        proofLabel: { zh: "查看 ScribeForge", en: "View ScribeForge" },
        workId: "scribeforge",
      },
      {
        id: "interface-systems",
        title: { zh: "界面整理与实现", en: "Interface Cleanup & Build" },
        subtitle: { zh: "从想法到上线", en: "Idea to release" },
        summary: {
          zh: "帮功能复杂的软件理顺排版、间距和交互状态，老系统和高清屏都能看清好用。",
          en: "Tidying typography, spacing, and UI states for complex tools across both legacy desktops and HiDPI screens.",
        },
        deliverables: [
          { zh: "字号层级、间距与状态规范", en: "Type scale, spacing & state styles" },
          { zh: "核心流程原型与页面组件", en: "Core prototypes & components" },
          { zh: "多端测试与交接说明", en: "Cross-device testing & handoff" },
        ],
        fit: {
          zh: "新工具起盘，或界面杂乱的老项目重构",
          en: "New tools or cluttered existing apps",
        },
        boundary: {
          zh: "不接只画图不写代码的纯视觉外包",
          en: "No mockup-only work without code",
        },
        plateCaption: {
          zh: "FIG.04 — TYPE SCALE ON A BASELINE GRID",
          en: "FIG.04 — TYPE SCALE ON A BASELINE GRID",
        },
        stack: ["Design Systems", "WinForms", "C# / .NET", "Playwright"],
        proofLabel: { zh: "查看 book-desk", en: "View book-desk" },
        workId: "book-desk",
      },
    ],
    focusLabel: { zh: "近期专注", en: "Currently in the workshop" },
    focusItems: [
      {
        project: "ScribeForge",
        note: { zh: "双路 OCR 差异比对与 EPUB 排版导出打磨", en: "Refining dual-OCR disagreement review and EPUB export" },
        status: { zh: "进行中", en: "Active" },
      },
      {
        project: "Elysium Player",
        note: { zh: "逐字时间轴编辑体验与离线工程管理", en: "Syllable-level timing editor and offline project workflows" },
        status: { zh: "迭代中", en: "Iterating" },
      },
      {
        project: "book-management-system",
        note: { zh: "私有系统功能梳理与介绍视频剪辑", en: "Documenting private workflows and cutting a walkthrough video" },
        status: { zh: "整理中", en: "Preparing" },
      },
    ],
  },
  method: {
    kicker: { zh: "工作方式", en: "Working Method" },
    heading: { zh: "我怎样工作", en: "How I work" },
    headingDisplay: "How I",
    headingAccent: "work",
    lead: {
      zh: "从设计到代码通常一个人跟完。先聊清需求再动手，少传话，效率高。",
      en: "I usually carry design and code myself. Align on scope first, then build without hand-off overhead.",
    },
    specs: [
      { label: { zh: "模式", en: "Mode" }, value: { zh: "独立负责", en: "Solo" } },
      { label: { zh: "节奏", en: "Iteration" }, value: { zh: "定好范围，分批修改", en: "Clear scope, batch edits" } },
      { label: { zh: "范围", en: "Ownership" }, value: { zh: "设计与开发一体", en: "Design & code" } },
      { label: { zh: "流程", en: "Process" }, value: { zh: "对齐 → 实现 → 上线", en: "Align → Build → Ship" } },
    ],
    principles: [
      {
        index: "01",
        title: { zh: "一个人从头跟到尾", en: "One person, start to finish" },
        body: {
          zh: "界面、动效和代码都在同一套思路下完成，减少多人转述带来的偏差。",
          en: "UI, motion, and code come from one pair of hands, avoiding hand-off drift.",
        },
      },
      {
        index: "02",
        title: { zh: "先定清楚，再集中改", en: "Agree first, revise in batches" },
        body: {
          zh: "开工前先明确做什么、不做什么。后续修改攒成一轮集中处理，不反复零碎折腾。",
          en: "Lock down scope before coding. Revisions happen in clear batches instead of scattered tweaks.",
        },
      },
      {
        index: "03",
        title: { zh: "对齐目标，独立执行", en: "Align on goals, own the build" },
        body: {
          zh: "你定问题和方向，具体怎么排版、怎么写代码交给我推进，我对最终效果负责。",
          en: "You set the goal; I handle layout, interaction, and implementation and stand behind the result.",
        },
      },
    ],
    stepsLabel: { zh: "合作节奏", en: "Typical cadence" },
    steps: [
      {
        index: "01",
        title: { zh: "对齐需求", en: "Align" },
        detail: { zh: "确认目标、使用场景和范围边界。", en: "Confirm goals, use cases, and scope." },
        deliverable: { zh: "一页范围清单", en: "One-page scope" },
      },
      {
        index: "02",
        title: { zh: "确定方向", en: "Direction" },
        detail: { zh: "先做 2–3 个核心界面小样，确认视觉和交互。", en: "Build 2–3 key screens to lock the look and feel." },
        deliverable: { zh: "核心界面小样", en: "Key screen samples" },
      },
      {
        index: "03",
        title: { zh: "开发实现", en: "Build" },
        detail: { zh: "按阶段完成功能并同步可访问的预览链接。", en: "Implement milestones and share live preview links." },
        deliverable: { zh: "可操作预览版", en: "Clickable preview" },
      },
      {
        index: "04",
        title: { zh: "测试上线", en: "Ship" },
        detail: { zh: "集中收尾修改，跑完桌面和移动端测试后部署。", en: "Apply final edits, test desktop and mobile, and deploy." },
        deliverable: { zh: "源码与线上版本", en: "Source & live build" },
      },
    ],
  },
  contact: {
    phone: "@BrainEno",
    email: "nodeman24@outlook.com",
    headlines: ["CALL ME", "FOR THE", "MARQUEE MOON"],
    marquee: { zh: "随时联系 —", en: "Get in touch —" },
    availability: { zh: "开放少量独立合作 · 远程", en: "Open for select independent work · Remote" },
    image: {
      src: "/images/telephone-booth.webp",
      alt: { zh: "电话亭", en: "Telephone booth" },
    },
    copyright: "© 2026 BrainEno. All rights reserved.",
    credit: {
      prefix: { zh: "设计与工程实现", en: "Design & Engineering by" },
      name: "BrainEno",
      url: "https://github.com/BrainEno",
    },
  },
  theme: {
    accent: "#e55139",
    stage: "#000000",
  },
};
