import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { communityPosts } from "@/lib/mock-data";

export default function Community() {
  const [newPost, setNewPost] = useState("");
  const [posts, setPosts] = useState(communityPosts);
  const [selectedTag, setSelectedTag] = useState("semua");

  const allTags = ["semua", ...Array.from(new Set(posts.flatMap((p) => p.tags)))];

  const filteredPosts = selectedTag === "semua" ? posts : posts.filter((p) => p.tags.includes(selectedTag));

  const handlePost = () => {
    if (!newPost.trim()) return;
    const post = {
      id: Date.now().toString(),
      author: "Anda",
      authorAddress: "0x1a2b...3c4d",
      avatar: "",
      content: newPost,
      timestamp: "Baru saja",
      likes: 0,
      replies: 0,
      tags: ["diskusi"],
    };
    setPosts([post, ...posts]);
    setNewPost("");
  };

  return (
    <AppLayout>
      <div className="p-8 md:p-16">
        <h1 className="font-display text-3xl text-foreground">KOMUNITAS</h1>
        <p className="text-muted-foreground font-body mt-2">Diskusi, kolaborasi, dan bangun bersama</p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-10 mb-10">
          {[
            { label: "Anggota", value: "3,891" },
            { label: "Post Hari Ini", value: "47" },
            { label: "Online", value: "234" },
          ].map((s) => (
            <div key={s.label} className="bg-card border border-border p-4 text-center">
              <p className="font-display text-xl text-foreground">{s.value}</p>
              <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* New Post */}
        <div className="bg-card border border-border p-6 mb-8">
          <textarea
            placeholder="Bagikan pemikiran Anda..."
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            className="w-full bg-muted border border-border p-4 text-sm font-body text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none resize-none h-24"
          />
          <div className="flex justify-end mt-3">
            <button
              onClick={handlePost}
              disabled={!newPost.trim()}
              className="px-6 py-2 bg-primary text-primary-foreground font-display text-xs hover:opacity-90 disabled:opacity-50"
            >
              POSTING
            </button>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-6">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-3 py-1.5 text-xs font-display border transition-colors duration-0 ${
                selectedTag === tag
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:border-primary"
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>

        {/* Posts */}
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <div key={post.id} className="bg-card border border-border p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 min-w-[2.5rem] bg-muted overflow-hidden">
                  {post.avatar && <img src={post.avatar} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className="font-display text-xs text-foreground">{post.author}</span>
                    <span className="text-xs text-muted-foreground font-mono">{post.authorAddress}</span>
                    <span className="text-xs text-muted-foreground font-body ml-auto">{post.timestamp}</span>
                  </div>
                  <p className="text-sm font-body text-foreground mt-3 leading-relaxed">{post.content}</p>
                  <div className="flex items-center gap-4 mt-4">
                    <button className="text-xs text-muted-foreground font-body hover:text-primary flex items-center gap-1">
                      ♡ {post.likes}
                    </button>
                    <button className="text-xs text-muted-foreground font-body hover:text-primary flex items-center gap-1">
                      💬 {post.replies}
                    </button>
                    <div className="flex gap-2 ml-auto">
                      {post.tags.map((tag) => (
                        <span key={tag} className="text-[10px] text-muted-foreground font-body">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
