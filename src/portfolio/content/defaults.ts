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
      zh: "从视觉定调、交互动效到工程交付由同一双手完成。擅长在审美克制与工程可靠之间找到平衡，让工具在离线、低配与移动端同样站得住脚。",
      en: "Visual direction, motion systems, and production engineering from one desk — restrained aesthetics backed by software that holds up offline, on modest hardware, and on mobile.",
    },
    items: [
      {
        id: "web-motion",
        title: { zh: "Web 工程与交互动效", en: "Web Engineering & Motion" },
        subtitle: { zh: "性能与叙事并行", en: "Performance with narrative" },
        summary: {
          zh: "滚动编排、WebGL 轻量化场景与纯静态导出。把帧率、响应速度与无障碍当作设计语言的一部分，而非上线后的补丁。",
          en: "Scroll choreography, lightweight WebGL scenes, and static exports where frame pacing, responsiveness, and accessibility are part of the design language.",
        },
        deliverables: [
          { zh: "可部署静态站点与完整源码", en: "Deployable static site & clean source" },
          { zh: "动效规范（时长 / 缓动 / 降级）", en: "Motion tokens (timing / easing / reduced-motion)" },
          { zh: "60fps 滚动与轻量化 WebGL 编排", en: "60fps scroll & lightweight WebGL choreography" },
        ],
        fit: {
          zh: "品牌站、作品集、强叙事发布页",
          en: "Brand sites, portfolios, narrative launch pages",
        },
        boundary: {
          zh: "不接需要专职 3D 美术管线的大型实时引擎项目",
          en: "Not heavy real-time 3D engines or full game pipelines",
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
        title: { zh: "跨平台原生应用", en: "Native Apps · Flutter" },
        subtitle: { zh: "桌面与移动端客户端", en: "Desktop & mobile clients" },
        summary: {
          zh: "打造专注内容与本地体验的客户端：离线缓存、本地草稿、精确的排版层级，以及跟随系统的深浅色与字体缩放。",
          en: "Focused clients built around local reliability: offline caching, on-device drafts, disciplined typography, and faithful system theme and type-scale support.",
        },
        deliverables: [
          { zh: "iOS / Android / 桌面同源客户端", en: "Single-codebase iOS, Android & desktop clients" },
          { zh: "离线缓存与本地草稿同步策略", en: "Offline cache & local-first draft sync" },
          { zh: "系统深浅色与动态字号完整适配", en: "Faithful system theme & dynamic type scaling" },
        ],
        fit: {
          zh: "阅读、写作、音频与个人创作工具",
          en: "Reading, writing, audio, and personal creative tools",
        },
        boundary: {
          zh: "深度依赖特定平台私有硬件 SDK 的场景需另行评估",
          en: "Deep proprietary hardware SDK integrations scoped separately",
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
        title: { zh: "全栈与本地优先系统", en: "Full-Stack & Local-First" },
        subtitle: { zh: "数据归用户掌控", en: "Data stays with its owner" },
        summary: {
          zh: "基于 monorepo 的端到端类型契约、自托管内容 API 与可独立运行的桌面工具流，减少不必要的云端耦合。",
          en: "Monorepo architectures with shared domain contracts, self-hosted publishing APIs, and single-device desktop workflows free of unnecessary cloud lock-in.",
        },
        deliverables: [
          { zh: "前后端共享类型契约与自托管 API", en: "Shared domain contracts & self-hosted API" },
          { zh: "SQLite 本地持久化与离线工作流", en: "Local SQLite persistence & offline workflows" },
          { zh: "可复现的构建与静态检查流水线", en: "Reproducible build & static verification pipeline" },
        ],
        fit: {
          zh: "文档处理、个人知识库、数据必须留在本地的内部工具",
          en: "Document tools, personal archives, local-data internal suites",
        },
        boundary: {
          zh: "不做需要多区域高并发运维的云端 SaaS 基础设施",
          en: "Not multi-region high-concurrency cloud SaaS ops",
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
        title: { zh: "界面系统与独立交付", en: "Interface Systems & Delivery" },
        subtitle: { zh: "从概念到上线", en: "Concept to release" },
        summary: {
          zh: "用统一的字体比例、间距网格与状态语言组织复杂软件，在旧环境与现代屏幕之间都保持清晰、耐看、好上手。",
          en: "Coherent type scales, spacing grids, and state languages that bring quiet clarity to complex tools across both legacy desktops and modern displays.",
        },
        deliverables: [
          { zh: "字体层级、间距网格与状态令牌", en: "Type scale, spacing grid & state tokens" },
          { zh: "关键流程交互原型与生产组件", en: "Key-flow prototypes & production components" },
          { zh: "跨端回归验证与交付文档", en: "Cross-device verification & handoff notes" },
        ],
        fit: {
          zh: "从零定调的新产品，或急需收敛秩序的既有工具",
          en: "Zero-to-one products or existing tools needing visual order",
        },
        boundary: {
          zh: "不做脱离代码落地的纯概念视觉稿",
          en: "Not purely conceptual mockups detached from shipping code",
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
      zh: "好的作品往往诞生在安静、专注且权责清晰的节奏里。比起热闹的流水线协作，我更擅长以独立主导的方式把事情做透。",
      en: "Strong software usually comes from quiet focus and clear ownership. Rather than crowded hand-off pipelines, I work best leading a project end to end.",
    },
    specs: [
      { label: { zh: "工作模式", en: "Mode" }, value: { zh: "独立主导 · Solo-First", en: "Solo-First" } },
      { label: { zh: "修改节奏", en: "Iteration" }, value: { zh: "先沟通透彻，再集中修订", en: "Align deeply, revise in batches" } },
      { label: { zh: "项目权责", en: "Ownership" }, value: { zh: "保留设计与工程主导权", en: "Creative & technical lead" } },
      { label: { zh: "交付范围", en: "Scope" }, value: { zh: "视觉定调 → 工程落地 → 验收", en: "Direction → Build → Verification" } },
    ],
    principles: [
      {
        index: "01",
        title: { zh: "倾向一个人完成，端到端负责", en: "Solo end-to-end ownership" },
        body: {
          zh: "我更习惯独自承担从界面设计、交互节奏到代码实现的完整链路。减少多人传话带来的信息损耗，才能让最终成品和最初判断保持同一套精度。",
          en: "I prefer owning the full arc from interface design and motion feel through production code. Eliminating hand-off friction keeps the finished product faithful to the original intent.",
        },
      },
      {
        index: "02",
        title: { zh: "先沟通清楚，再集中修改", en: "Align first, revise cleanly" },
        body: {
          zh: "在动手写代码前，我会花足够时间与你把目标、边界和取舍聊透；每一轮修改都基于明确共识成批推进，而不是陷入零碎、反复的即时改动。",
          en: "Before committing to code, we clarify goals, constraints, and trade-offs. Each round of changes happens deliberately in focused batches instead of fragmented back-and-forth.",
        },
      },
      {
        index: "03",
        title: { zh: "希望拥有主导权，并对结果负责", en: "Lead the craft, own the outcome" },
        body: {
          zh: "一个好产品需要统一的审美与技术判断。我希望在视觉语言、交互细节与架构方案上保留充分主导空间——你提出问题与方向，我用专业判断给出答案。",
          en: "Coherent work requires a single point of view. I ask for room to lead visual direction, interaction details, and architecture — you define the problem, and I answer for the quality of the solution.",
        },
      },
    ],
    stepsLabel: { zh: "合作节奏", en: "Typical cadence" },
    steps: [
      {
        index: "01",
        title: { zh: "需求对齐", en: "Alignment" },
        detail: { zh: "明确目标、使用场景、边界约束与验收口径，确保双方站在同一张地图上。", en: "Clarify goals, context, constraints, and what success looks like before design begins." },
        deliverable: { zh: "一页目标与范围说明", en: "One-page scope brief" },
      },
      {
        index: "02",
        title: { zh: "关键界面定调", en: "Key direction" },
        detail: { zh: "先通过 2–3 个核心画面与动效原型确定气质，不盲目铺开全量开发。", en: "Set the visual and motion language through 2–3 decisive screens before scaling out." },
        deliverable: { zh: "核心画面 / 原型", en: "Core screens & prototype" },
      },
      {
        index: "03",
        title: { zh: "独立实现", en: "Focused build" },
        detail: { zh: "按既定方向独立完成工程实现与静态检查，节点交付可真实操作的预览版本。", en: "Execute the build with strict type checks and share playable milestone previews." },
        deliverable: { zh: "里程碑预览版本", en: "Milestone preview build" },
      },
      {
        index: "04",
        title: { zh: "集中打磨与交付", en: "Refine & ship" },
        detail: { zh: "汇总共识后集中完成修订，执行跨端与性能验收，顺利交付上线。", en: "Apply agreed revisions in one focused pass, verify across devices, and ship cleanly." },
        deliverable: { zh: "源码 / 静态产物与文档", en: "Production build & notes" },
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
