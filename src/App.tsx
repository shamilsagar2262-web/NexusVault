
import { useEffect, useMemo, useState } from "react";
import {
  Search, Plus, Bookmark, BookmarkCheck, ExternalLink,
  Code2, Globe, Database, Palette, Terminal, BookOpen,
  Layers, X, Github, Sparkles, Menu
} from "lucide-react";

type Category =
  | "All"
  | "Programming"
  | "APIs"
  | "Tools"
  | "Learning"
  | "Design";

type Resource = {
  id: number;
  name: string;
  description: string;
  url: string;
  category: Exclude<Category, "All">;
  tags: string[];
  featured?: boolean;
};

const initialResources: Resource[] = [
  {
    id: 1,
    name: "GitHub",
    description: "The world's leading platform for hosting and collaborating on code.",
    url: "https://github.com",
    category: "Tools",
    tags: ["Git", "Collaboration"],
    featured: true
  },
  {
    id: 2,
    name: "React",
    description: "A JavaScript library for building interactive user interfaces.",
    url: "https://react.dev",
    category: "Programming",
    tags: ["JavaScript", "Frontend"],
    featured: true
  },
  {
    id: 3,
    name: "MDN Web Docs",
    description: "Reliable documentation for web technologies and browser APIs.",
    url: "https://developer.mozilla.org",
    category: "Learning",
    tags: ["HTML", "CSS", "JavaScript"]
  },
  {
    id: 4,
    name: "Vercel",
    description: "A platform for deploying and scaling modern web applications.",
    url: "https://vercel.com",
    category: "Tools",
    tags: ["Deployment", "Hosting"]
  },
  {
    id: 5,
    name: "JSONPlaceholder",
    description: "A free fake REST API for testing and prototyping applications.",
    url: "https://jsonplaceholder.typicode.com",
    category: "APIs",
    tags: ["REST", "Testing"]
  },
  {
    id: 6,
    name: "Figma",
    description: "A collaborative interface design and prototyping platform.",
    url: "https://figma.com",
    category: "Design",
    tags: ["UI", "UX"]
  },
  {
    id: 7,
    name: "FreeCodeCamp",
    description: "Learn programming through free lessons and hands-on projects.",
    url: "https://www.freecodecamp.org",
    category: "Learning",
    tags: ["Courses", "Practice"]
  },
  {
    id: 8,
    name: "Postman",
    description: "Build, test and collaborate on APIs with powerful developer tools.",
    url: "https://postman.com",
    category: "APIs",
    tags: ["API", "Testing"]
  },
  {
    id: 9,
    name: "Tailwind CSS",
    description: "A utility-first CSS framework for rapidly building custom designs.",
    url: "https://tailwindcss.com",
    category: "Programming",
    tags: ["CSS", "Frontend"]
  },
  {
    id: 10,
    name: "Lucide",
    description: "A beautiful and consistent open-source icon library.",
    url: "https://lucide.dev",
    category: "Design",
    tags: ["Icons", "UI"]
  },
  {
    id: 11,
    name: "Supabase",
    description: "An open-source backend platform with database and authentication.",
    url: "https://supabase.com",
    category: "Tools",
    tags: ["Database", "Backend"]
  },
  {
    id: 12,
    name: "Public APIs",
    description: "A curated collection of free APIs for developers.",
    url: "https://github.com/public-apis/public-apis",
    category: "APIs",
    tags: ["Open Source", "Collection"]
  }
];

const categories: Category[] = [
  "All", "Programming", "APIs", "Tools", "Learning", "Design"
];

const icons = {
  Programming: Code2,
  APIs: Globe,
  Tools: Terminal,
  Learning: BookOpen,
  Design: Palette
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [resources, setResources] = useState<Resource[]>(
    () => loadStored("nexus-resources", initialResources)
  );
  const [favorites, setFavorites] = useState<number[]>(
    () => loadStored("nexus-favorites", [])
  );
  const [category, setCategory] = useState<Category>("All");
  const [query, setQuery] = useState("");
  const [showFavorites, setShowFavorites] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    url: "",
    category: "Tools" as Exclude<Category, "All">
  });

  useEffect(() => {
    localStorage.setItem("nexus-resources", JSON.stringify(resources));
  }, [resources]);

  useEffect(() => {
    localStorage.setItem("nexus-favorites", JSON.stringify(favorites));
  }, [favorites]);

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const matchesCategory =
        category === "All" || resource.category === category;

      const matchesSearch = [
        resource.name,
        resource.description,
        resource.category,
        ...resource.tags
      ].join(" ").toLowerCase().includes(query.toLowerCase());

      const matchesFavorite =
        !showFavorites || favorites.includes(resource.id);

      return matchesCategory && matchesSearch && matchesFavorite;
    });
  }, [resources, category, query, showFavorites, favorites]);

  const toggleFavorite = (id: number) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const addResource = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const parsedUrl = new URL(form.url);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return;
      }

      const newResource: Resource = {
        id: Date.now(),
        name: form.name.trim(),
        description: form.description.trim(),
        url: parsedUrl.href,
        category: form.category,
        tags: ["Community"]
      };

      setResources((current) => [newResource, ...current]);
      setForm({
        name: "",
        description: "",
        url: "",
        category: "Tools"
      });
      setShowForm(false);
      setCategory("All");
      setShowFavorites(false);
      setQuery("");
    } catch {
      alert("Please enter a valid HTTP or HTTPS URL.");
    }
  };

  const totalCategories = new Set(resources.map((r) => r.category)).size;

  return (
    <div className="app">
      <aside className={`sidebar ${mobileMenu ? "mobile-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Layers size={22} /></div>
          <div>
            <h2>Nexus<span>Vault</span></h2>
            <small>DEVELOPER ECOSYSTEM</small>
          </div>
          <button className="mobile-close icon-button" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="side-label">WORKSPACE</div>

        <button
          className={`nav-item ${!showFavorites ? "active" : ""}`}
          onClick={() => {
            setShowFavorites(false);
            setMobileMenu(false);
          }}
        >
          <Layers size={18} /> Explore resources
        </button>

        <button
          className={`nav-item ${showFavorites ? "active" : ""}`}
          onClick={() => {
            setShowFavorites(true);
            setMobileMenu(false);
          }}
        >
          <Bookmark size={18} /> My collection
          <span className="nav-count">{favorites.length}</span>
        </button>

        <div className="side-label category-label">CATEGORIES</div>

        {categories.map((item) => {
          const Icon = item === "All" ? Layers : icons[item];
          return (
            <button
              key={item}
              className={`nav-item ${category === item ? "active" : ""}`}
              onClick={() => {
                setCategory(item);
                setShowFavorites(false);
                setMobileMenu(false);
              }}
            >
              <Icon size={18} /> {item}
              {item === "All" && (
                <span className="nav-count">{resources.length}</span>
              )}
            </button>
          );
        })}

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <Sparkles size={17} />
            <strong>Built for developers.</strong>
            <p>One vault. Endless possibilities.</p>
          </div>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="github-link">
            <Github size={17} /> GitHub
            <ExternalLink size={13} />
          </a>
          <small className="version">NEXUSVAULT v1.0.0</small>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="mobile-overlay"
          aria-label="Close menu"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main">
        <header className="topbar">
          <button className="icon-button menu-toggle" onClick={() => setMobileMenu(true)}>
            <Menu size={21} />
          </button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>NexusVault</strong></div>
          <button className="add-button" onClick={() => setShowForm(true)}>
            <Plus size={17} /> <span>Add resource</span>
          </button>
        </header>

        <section className="content">
          <div className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><span className="live-dot" /> OPEN-SOURCE RESOURCE HUB</div>
              <h1>Your developer<br />toolkit, <span>centralized.</span></h1>
              <p>Discover the tools, documentation and resources that help you build better things.</p>
              <div className="hero-actions">
                <button className="primary-button" onClick={() => {
                  setCategory("All");
                  setShowFavorites(false);
                  document.getElementById("resources")?.scrollIntoView({ behavior: "smooth" });
                }}>
                  Explore library <ExternalLink size={16} />
                </button>
                <a href="https://github.com" target="_blank" rel="noreferrer" className="secondary-button">
                  <Github size={16} /> View on GitHub
                </a>
              </div>
            </div>
            <div className="hero-art">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="vault-glow" />
              <div className="vault-icon"><Layers size={64} strokeWidth={1.3} /></div>
              <div className="floating-tag tag-one"><Code2 size={15} /> CODE</div>
              <div className="floating-tag tag-two"><Database size={15} /> DATA</div>
              <div className="floating-tag tag-three"><Globe size={15} /> WEB</div>
            </div>
          </div>

          <div className="stats">
            <div className="stat">
              <div className="stat-icon purple"><Layers size={19} /></div>
              <div><strong>{resources.length}</strong><span>Total resources</span></div>
            </div>
            <div className="stat">
              <div className="stat-icon blue"><Bookmark size={19} /></div>
              <div><strong>{favorites.length}</strong><span>Saved resources</span></div>
            </div>
            <div className="stat">
              <div className="stat-icon green"><Globe size={19} /></div>
              <div><strong>{totalCategories}</strong><span>Categories</span></div>
            </div>
          </div>

          <section className="resource-section" id="resources">
            <div className="section-heading">
              <div>
                <div className="eyebrow">THE LIBRARY</div>
                <h2>{showFavorites ? "Your collection" : "Explore resources"}</h2>
                <p>
                  {showFavorites
                    ? "Your personally saved developer resources."
                    : "Handpicked resources for your next big idea."}
                </p>
              </div>
              <span className="result-count">{filteredResources.length} RESULTS</span>
            </div>

            <div className="toolbar">
              <div className="search-box">
                <Search size={18} />
                <input
                  type="search"
                  placeholder="Search resources, tools, tags..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button className="icon-button" onClick={() => setQuery("")}>
                    <X size={16} />
                  </button>
                )}
              </div>
              <div className="filter-pills">
                {categories.map((item) => (
                  <button
                    key={item}
                    className={`filter-pill ${category === item ? "selected" : ""}`}
                    onClick={() => {
                      setCategory(item);
                      setShowFavorites(false);
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="resource-grid">
              {filteredResources.map((resource) => {
                const Icon = icons[resource.category];
                const saved = favorites.includes(resource.id);

                return (
                  <article className="resource-card" key={resource.id}>
                    <div className="card-top">
                      <div className={`resource-icon ${resource.category.toLowerCase()}`}>
                        <Icon size={22} />
                      </div>
                      <button
                        className={`save-button ${saved ? "saved" : ""}`}
                        aria-label={saved ? "Remove favourite" : "Save favourite"}
                        onClick={() => toggleFavorite(resource.id)}
                      >
                        {saved ? <BookmarkCheck size={19} /> : <Bookmark size={19} />}
                      </button>
                    </div>

                    <div className="card-category">{resource.category}</div>
                    <h3>{resource.name}</h3>
                    <p className="card-description">{resource.description}</p>

                    <div className="tags">
                      {resource.tags.map((tag) => <span key={tag}>{tag}</span>)}
                    </div>

                    <div className="card-footer">
                      <span className="resource-status"><span /> RESOURCE</span>
                      <a href={resource.url} target="_blank" rel="noreferrer" aria-label={`Visit ${resource.name}`}>
                        Visit resource <ExternalLink size={14} />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredResources.length === 0 && (
              <div className="empty-state">
                <div><Search size={27} /></div>
                <h3>No resources found</h3>
                <p>Try another search or change your category filter.</p>
                <button className="secondary-button" onClick={() => {
                  setQuery("");
                  setCategory("All");
                  setShowFavorites(false);
                }}>
                  Clear filters
                </button>
              </div>
            )}
          </section>

          <footer className="footer">
            <span>© 2026 NexusVault. Built for the developer community.</span>
            <span>Open source <span className="footer-dot">•</span> MIT Licensed</span>
          </footer>
        </section>
      </main>

      {showForm && (
        <div className="modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setShowForm(false);
        }}>
          <div className="modal">
            <div className="modal-heading">
              <div>
                <div className="eyebrow">COMMUNITY CONTRIBUTION</div>
                <h2>Add a resource</h2>
                <p>Share something useful with other developers.</p>
              </div>
              <button className="icon-button" onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={addResource}>
              <label>Resource name</label>
              <input
                required
                maxLength={60}
                placeholder="e.g. Next.js"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <label>Description</label>
              <textarea
                required
                maxLength={180}
                placeholder="What makes this resource useful?"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />

              <label>Resource URL</label>
              <input
                required
                type="url"
                placeholder="https://example.com"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({
                  ...form,
                  category: e.target.value as Exclude<Category, "All">
                })}
              >
                {categories.filter((item) => item !== "All").map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              <button className="primary-button submit-button" type="submit">
                <Plus size={17} /> Add to library
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
