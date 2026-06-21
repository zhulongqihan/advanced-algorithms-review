import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Flame,
  GraduationCap,
  Layers,
  ListChecks,
  Menu,
  NotebookPen,
  Search,
  X,
} from "lucide-react";
import MiniSearch from "minisearch";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Topic = {
  id: string;
  title: string;
  fileName: string;
  slug: string;
  raw: string;
  summary: string;
  headings: string[];
};

type SearchDoc = {
  id: string;
  title: string;
  content: string;
};

const rawModules = import.meta.glob("../content/exam_points/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const iconMap = [BookOpen, Search, FileText, Layers, Layers, Flame, ListChecks, CheckCircle2, NotebookPen, Search, GraduationCap, FileText];

function fileNameOf(path: string) {
  return decodeURIComponent(path.split("/").pop() ?? path);
}

function cleanTitle(raw: string, fileName: string) {
  const firstHeading = raw.match(/^#\s+(.+)$/m)?.[1]?.trim();
  if (firstHeading) return firstHeading.replace(/^考点\s*\d+\s*[：:]\s*/, "");
  return fileName.replace(/\.md$/i, "").replace(/^\d+_/, "").replace(/_/g, " ");
}

function makeTopics(): Topic[] {
  return Object.entries(rawModules)
    .map(([path, raw]) => {
      const fileName = fileNameOf(path);
      const id = fileName.match(/^(\d{2})_/)?.[1] ?? "00";
      const title = cleanTitle(raw, fileName);
      const headings = [...raw.matchAll(/^##\s+(.+)$/gm)].map((match) => match[1].trim());
      const summary =
        raw
          .replace(/^#.*$/gm, "")
          .replace(/\*\*/g, "")
          .replace(/\[[^\]]+\]\([^)]+\)/g, "")
          .split(/\n+/)
          .map((line) => line.trim())
          .filter(Boolean)
          .slice(0, 2)
          .join(" ");

      return {
        id,
        title,
        fileName,
        slug: `topic-${id}`,
        raw,
        summary,
        headings,
      };
    })
    .filter((topic) => /^0[1-9]|1[0-2]$/.test(topic.id))
    .sort((a, b) => Number(a.id) - Number(b.id));
}

function headingId(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

function App() {
  const topics = useMemo(makeTopics, []);
  const [activeId, setActiveId] = useState(() => {
    const fromHash = window.location.hash.replace("#topic-", "");
    return topics.some((topic) => topic.id === fromHash) ? fromHash : topics[0]?.id ?? "01";
  });
  const [query, setQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const activeTopic = topics.find((topic) => topic.id === activeId) ?? topics[0];
  const activeIndex = topics.findIndex((topic) => topic.id === activeTopic.id);

  const search = useMemo(() => {
    const index = new MiniSearch<SearchDoc>({
      fields: ["title", "content"],
      storeFields: ["title"],
      searchOptions: {
        boost: { title: 3 },
        fuzzy: 0.18,
        prefix: true,
      },
    });

    index.addAll(
      topics.map((topic) => ({
        id: topic.id,
        title: topic.title,
        content: topic.raw,
      })),
    );

    return index;
  }, [topics]);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    return search.search(query.trim()).slice(0, 6);
  }, [query, search]);

  useEffect(() => {
    window.history.replaceState(null, "", `#topic-${activeId}`);
  }, [activeId]);

  const selectTopic = (id: string) => {
    setActiveId(id);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBy = (delta: number) => {
    const next = topics[activeIndex + delta];
    if (next) selectTopic(next.id);
  };

  return (
    <div className="app">
      <header className="topbar">
        <button className="icon-button mobile-only" aria-label="打开目录" onClick={() => setMobileNavOpen(true)}>
          <Menu size={20} />
        </button>
        <div className="brand">
          <div className="brand-mark">
            <GraduationCap size={25} />
          </div>
          <div>
            <div className="brand-title">高级算法期末保命复习站</div>
            <div className="brand-subtitle">软件学院 · 研究生考试复习系统</div>
          </div>
          <span className="term-badge">2026 期末</span>
        </div>

        <div className="search-box">
          <Search size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索概念、算法、公式、证明...（如：平摊分析、DP、最小生成树）"
            aria-label="搜索复习资料"
          />
          <kbd>Ctrl K</kbd>
          {searchResults.length > 0 && (
            <div className="search-popover">
              {searchResults.map((result) => (
                <button key={result.id} onClick={() => selectTopic(result.id)}>
                  <span>{String(result.id).padStart(2, "0")}</span>
                  {result.title}
                </button>
              ))}
            </div>
          )}
        </div>

        <nav className="top-actions" aria-label="学习工具">
          <span>
            <Flame size={18} /> 考前冲刺
          </span>
          <span>
            <ListChecks size={18} /> 背诵清单
          </span>
          <span>
            <NotebookPen size={18} /> 笔记
          </span>
        </nav>
      </header>

      <div className="workspace">
        <aside className={`sidebar ${mobileNavOpen ? "open" : ""}`}>
          <div className="mobile-drawer-head">
            <strong>考试大纲</strong>
            <button className="icon-button" aria-label="关闭目录" onClick={() => setMobileNavOpen(false)}>
              <X size={18} />
            </button>
          </div>
          <div className="sidebar-title">考试大纲 <span>12 个主题</span></div>
          <div className="topic-list">
            {topics.map((topic, index) => {
              const Icon = iconMap[index] ?? FileText;
              return (
                <button
                  key={topic.id}
                  className={topic.id === activeTopic.id ? "topic-item active" : "topic-item"}
                  onClick={() => selectTopic(topic.id)}
                >
                  <Icon size={19} />
                  <span>{Number(topic.id)}. {topic.title}</span>
                </button>
              );
            })}
          </div>

          <div className="progress-panel">
            <div className="progress-title">整体学习进度</div>
            <div className="progress-row">
              <div className="ring" style={{ "--progress": `${Math.round(((activeIndex + 1) / topics.length) * 100)}%` } as React.CSSProperties}>
                <span>{Math.round(((activeIndex + 1) / topics.length) * 100)}%</span>
              </div>
              <div>
                <strong>正在复习</strong>
                <p>{activeIndex + 1} / {topics.length} 主题</p>
              </div>
            </div>
            <button className="outline-button" onClick={() => selectTopic("01")}>从第 1 个考点开始</button>
          </div>
        </aside>

        <main className="reader">
          <div className="reader-head">
            <div>
              <p className="file-label">{activeTopic.fileName}</p>
              <h1>{Number(activeTopic.id)}. {activeTopic.title}</h1>
            </div>
            <div className="pager">
              <button className="soft-button" disabled={activeIndex === 0} onClick={() => goBy(-1)}>
                <ChevronLeft size={16} /> 上一个
              </button>
              <button className="soft-button" disabled={activeIndex === topics.length - 1} onClick={() => goBy(1)}>
                下一个 <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <article className="markdown-card">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: () => null,
                h2: ({ children }) => <h2 id={headingId(String(children))}>{children}</h2>,
                h3: ({ children }) => <h3>{children}</h3>,
                table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>,
                blockquote: ({ children }) => <blockquote><AlertTriangle size={18} /> <div>{children}</div></blockquote>,
              }}
            >
              {activeTopic.raw}
            </ReactMarkdown>
          </article>
        </main>

        <aside className="right-rail">
          <section className="rail-card">
            <h2>本节目录</h2>
            <nav className="toc">
              {activeTopic.headings.slice(0, 12).map((heading) => (
                <a key={heading} href={`#${headingId(heading)}`}>{heading.replace(/^\d+\.\s*/, "")}</a>
              ))}
            </nav>
          </section>

          <section className="rail-card">
            <h2>快速判断</h2>
            <div className="stat">
              <CheckCircle2 size={18} />
              <span>内容来源</span>
              <strong>课件标注</strong>
            </div>
            <div className="stat">
              <BookOpen size={18} />
              <span>复习定位</span>
              <strong>期末保命</strong>
            </div>
            <div className="stat">
              <ListChecks size={18} />
              <span>当前主题</span>
              <strong>{activeIndex + 1} / {topics.length}</strong>
            </div>
          </section>

          <section className="rail-card tags">
            <h2>复习关键词</h2>
            <span>定义</span>
            <span>公式</span>
            <span>伪代码</span>
            <span>复杂度</span>
            <span>证明模板</span>
            <span>易错点</span>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default App;
