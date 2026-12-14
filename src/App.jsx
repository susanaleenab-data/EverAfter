
import { useEffect, useState } from "react";
import { Link, Route, Routes, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight, CalendarDays, Check, Church, Heart, MapPin, Music2,
  Sparkles, PartyPopper, Clock, ImagePlus
} from "lucide-react";
import { themes } from "./data/themes";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

const blank = {
  event_type: "Wedding",
  partner_one: "",
  partner_two: "",
  event_date: "",
  event_time: "",
  venue: "",
  city: "",
  venue_map_url: "",
  message: "Two hearts, one beautiful journey. We would love to celebrate this special day with you.",
  slug: "",
  theme_id: "ivory",
  bride_photo: "",
  groom_photo: "",
  couple_photo: "",
  gallery: [],
  custom_background: "",
  background_mode: "theme",
  background_color: "#fbf7ef",
  overlay: 24,
  photo_layout: "couple",
  gallery_display: "slideshow",
  show_rsvp: true,
  love_story: "",
  rsvp_deadline: "",
  bride_parents: "",
  groom_parents: "",
  family_note: "",
  font_family: "Playfair Display",
  font_color: "",
  extra_title: "",
  extra_message: "",
  music_url: "",
  events: []
};

const fontChoices = [
  "Playfair Display",
  "Cormorant Garamond",
  "Great Vibes",
  "DM Sans",
  "Lora",
  "Cinzel",
  "Dancing Script",
  "Georgia"
];

function makeSlug(a, b) {
  return [a, b]
    .filter(Boolean)
    .join("-")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function mapsUrl(url, venue, city) {
  return url?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      [venue, city].filter(Boolean).join(", ")
    )}`;
}

function Home() {
  return (
    <main className="home">
      <nav className="nav">
        <Link className="brand" to="/">everafter<span>✦</span></Link>
        <a href="#how">How it works</a>
        <Link className="nav-cta" to="/create">
          Create invitation <ArrowRight size={16} />
        </Link>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><Sparkles size={14} /> YOUR STORY, BEAUTIFULLY INVITED</p>
          <h1>Some moments<br />deserve <em>their own</em><br />little world.</h1>
          <p className="lead">
            Create a wedding or engagement website that feels like you.
            Share your story, your photographs, and every celebration in one beautiful link.
          </p>
          <Link className="primary-btn" to="/create">
            Create your invitation <ArrowRight size={17} />
          </Link>
          <div className="hero-note">
            <Heart size={14} /> Made for the moments that matter
          </div>
        </div>

        <div className="hero-art">
          <div className="floating-label">A little forever begins</div>
          <div className="sample-card">
            <div className="sample-top">TOGETHER WITH THEIR FAMILIES</div>
            <div className="sample-flower">❧</div>
            <div className="sample-names">Olivia <i>&</i> James</div>
            <div className="sample-rule" />
            <div className="sample-invite">REQUEST THE PLEASURE<br />OF YOUR COMPANY</div>
            <div className="sample-date">JUNE 21 · 2027</div>
            <div className="sample-bottom">A DAY TO REMEMBER · A LOVE TO CELEBRATE</div>
          </div>
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
        </div>
      </section>

      <section className="feature-strip" id="how">
        <div><span>01</span><b>Make it yours</b><small>Add names, photos and your story.</small></div>
        <div><span>02</span><b>Find your style</b><small>Choose a theme and make it personal.</small></div>
        <div><span>03</span><b>Share the feeling</b><small>Publish one link for everyone you love.</small></div>
      </section>

      <section className="bottom-cta">
        <p className="eyebrow">THE FIRST PAGE OF FOREVER</p>
        <h2>Your invitation should feel<br /><em>as special as the day.</em></h2>
        <Link className="text-link" to="/create">
          Let's create something lovely <ArrowRight size={16} />
        </Link>
      </section>

      <footer>everafter ✦ <span>Made for your once-upon-a-time.</span></footer>
    </main>
  );
}

function compressImage(file, callback) {
  if (!file || !file.type.startsWith("image/")) return;

  if (file.size > 12 * 1024 * 1024) {
    window.alert("Choose an image smaller than 12 MB.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const img = new Image();

    img.onload = () => {
      const max = 1500;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");

      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);

      canvas.getContext("2d").drawImage(
        img, 0, 0, canvas.width, canvas.height
      );

      callback(canvas.toDataURL("image/jpeg", 0.78));
    };

    img.src = reader.result;
  };

  reader.readAsDataURL(file);
}

function ImageField({ label, value, onChange }) {
  return (
    <label className="upload-field">
      {label}
      <input
        type="file"
        accept="image/*"
        onChange={e => compressImage(e.target.files?.[0], onChange)}
      />
      {value && (
        <span className="upload-status">
          ✓ Image added
          <button type="button" onClick={() => onChange("")}>Remove</button>
        </span>
      )}
    </label>
  );
}

function SectionTitle({ n, title, desc }) {
  return (
    <div className="section-title">
      <span>{n}</span>
      <div>
        <h2>{title}</h2>
        <p>{desc}</p>
      </div>
    </div>
  );
}

function InvitationPreview({ data, theme }) {
  const date = data.event_date
    ? new Date(`${data.event_date}T12:00:00`).toLocaleDateString(
        undefined,
        { day: "numeric", month: "long", year: "numeric" }
      )
    : "Your special date";

  const bg =
    data.background_mode === "custom" && data.custom_background
      ? `linear-gradient(rgba(20,20,20,${(Number(data.overlay) || 0) / 100}),rgba(20,20,20,${(Number(data.overlay) || 0) / 100})),url("${data.custom_background}") center/cover`
      : data.background_mode === "color"
        ? data.background_color
        : theme.paper;

  const photos = data.gallery?.length
    ? data.gallery.slice(0, 3)
    : [data.couple_photo || data.bride_photo || data.groom_photo].filter(Boolean);

  const font = data.font_family || theme.font;
  const color = data.font_color ||
    (data.background_mode === "custom" ? "#ffffff" : theme.ink);

  return (
    <div className="preview-wrap" style={{ background: theme.bg }}>
      <div
        className={`preview-card ${data.background_mode === "custom" ? "has-custom-bg" : ""}`}
        style={{
          background: bg,
          color,
          fontFamily: font,
          borderColor: theme.accent,
          "--invite-color": color
        }}
      >
        {photos.length > 0 && (
          <div className="preview-photos">
            <img src={photos[0]} alt="Couple" />
            {photos[1] && <img src={photos[1]} alt="Wedding memory" />}
            {photos[2] && <img src={photos[2]} alt="Wedding memory" />}
          </div>
        )}

        <div className="preview-ornament" style={{ color: theme.accent }}>
          {theme.ornament}
        </div>
        <p className="preview-kicker">TOGETHER WITH THEIR FAMILIES</p>
        <h2>{data.partner_one || "Your name"} <i>&</i><br />{data.partner_two || "Their name"}</h2>
        <div className="preview-divider" style={{ background: theme.accent }} />
        <p className="preview-kicker">INVITE YOU TO CELEBRATE THEIR</p>
        <h3>{data.event_type || "Wedding"}</h3>
        <p className="preview-date">
          {date}{data.event_time ? ` · ${data.event_time}` : ""}
        </p>
        <p className="preview-message">{data.message}</p>

        {(data.venue || data.city) && (
          <p className="preview-venue">
            <MapPin size={14} />
            {[data.venue, data.city].filter(Boolean).join(", ")}
          </p>
        )}

        <div className="preview-ornament bottom-ornament" style={{ color: theme.accent }}>
          {theme.ornament}
        </div>
      </div>
    </div>
  );
}

function Builder() {
  const [data, setData] = useState(() => {
    try {
      return {
        ...blank,
        ...JSON.parse(localStorage.getItem("everafter-draft") || "{}")
      };
    } catch {
      return blank;
    }
  });

  const [activeTheme, setActiveTheme] = useState(data.theme_id || "ivory");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const navigate = useNavigate();

  const theme = themes.find(t => t.id === activeTheme) || themes[0];

  useEffect(() => {
    try {
      localStorage.setItem(
        "everafter-draft",
        JSON.stringify({ ...data, theme_id: activeTheme })
      );
    } catch {
      setStatus("Your browser storage is full. Remove a few large photos and try again.");
    }
  }, [data, activeTheme]);

  const update = (k, v) =>
    setData(old => ({ ...old, [k]: v }));

  function addGallery(file) {
    compressImage(file, url =>
      setData(old => ({
        ...old,
        gallery: [...(old.gallery || []), url].slice(0, 10)
      }))
    );
  }

  function addEvent() {
    update("events", [
      ...(data.events || []),
      {
        id: Date.now(),
        name: "Reception",
        date: data.event_date,
        time: "",
        venue: "",
        city: "",
        map_url: ""
      }
    ]);
  }

  function changeEvent(id, key, value) {
    update(
      "events",
      (data.events || []).map(ev =>
        ev.id === id ? { ...ev, [key]: value } : ev
      )
    );
  }

  // Corrected cloud publishing function
  async function publish(e) {
    e.preventDefault();

    console.log("PUBLISH CLICKED", {
      configured: isSupabaseConfigured,
      supabaseExists: Boolean(supabase)
    });

    if (!data.partner_one.trim() || !data.partner_two.trim()) {
      setStatus("Please enter both names before publishing.");
      return;
    }

    setSaving(true);
    setStatus("");

    const slug =
      makeSlug(data.partner_one, data.partner_two) ||
      `celebration-${Date.now()}`;

    const record = {
      ...data,
      slug,
      theme_id: activeTheme,
      published: true
    };

    try {
      if (isSupabaseConfigured && supabase) {
        const imageKeys = [
          "bride_photo",
          "groom_photo",
          "couple_photo",
          "custom_background"
        ];

        const cloudRecord = {
          ...record,
          gallery: [...(record.gallery || [])]
        };

        const uploadImage = async (value, label) => {
          if (!value || !value.startsWith("data:image/")) {
            return value;
          }

          const match = value.match(
            /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/
          );

          if (!match) {
            throw new Error(
              "One of the selected images could not be processed."
            );
          }

          const mime = match[1];

          const bytes = Uint8Array.from(
            atob(match[2]),
            c => c.charCodeAt(0)
          );

          const ext = mime.includes("png")
            ? "png"
            : mime.includes("webp")
              ? "webp"
              : "jpg";

          const path =
            `${slug}/${crypto.randomUUID()}-${label}.${ext}`;

          const { error: uploadError } = await supabase.storage
            .from("invitation-photos")
            .upload(
              path,
              new Blob([bytes], { type: mime }),
              {
                contentType: mime,
                upsert: false
              }
            );

          if (uploadError) throw uploadError;

          const { data: publicData } = supabase.storage
            .from("invitation-photos")
            .getPublicUrl(path);

          return publicData.publicUrl;
        };

        for (const key of imageKeys) {
          cloudRecord[key] = await uploadImage(cloudRecord[key], key);
        }

        cloudRecord.gallery = await Promise.all(
          cloudRecord.gallery.map((photo, i) =>
            uploadImage(photo, `gallery-${i + 1}`)
          )
        );

        const payload = {
          slug,
          partner_one: record.partner_one,
          partner_two: record.partner_two,
          event_type: record.event_type,
          event_date: record.event_date || null,
          event_time: record.event_time || null,
          venue: record.venue,
          city: record.city,
          message: record.message,
          theme_id: record.theme_id,
          published: true,
          content: cloudRecord
        };

        const { data: saved, error } = await supabase
          .from("invitations")
          .insert(payload)
          .select("id,slug")
          .single();

        if (error) throw error;

        localStorage.removeItem("everafter-draft");
        navigate(`/invite/${saved.slug}`);
        return;
      }

      const all = JSON.parse(
        localStorage.getItem("everafter-invitations") || "{}"
      );

      all[slug] = record;

      localStorage.setItem(
        "everafter-invitations",
        JSON.stringify(all)
      );

      localStorage.removeItem("everafter-draft");
      navigate(`/invite/${slug}`);

    } catch (err) {
      console.error("EverAfter publish error:", err);

      setStatus(
        err.message ||
        "Could not publish your invitation. Check your Supabase setup and try again."
      );

    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="builder-page">
      <header className="builder-header">
        <Link className="brand" to="/">everafter<span>✦</span></Link>
        <span className="step-label">INVITATION STUDIO <i>·</i> YOUR FIRST DRAFT</span>
        <Link to="/" className="back-link">Exit studio</Link>
      </header>

      <div className="builder-heading">
        <p className="eyebrow">LET'S MAKE SOMETHING MEANINGFUL</p>
        <h1>Your day, your <em>story.</em></h1>
        <p>Build your invitation, then watch it come alive.</p>
      </div>

      <div className="builder-layout">
        <form className="editor-panel" onSubmit={publish}>
          <section className="form-section">
            <SectionTitle n="01" title="The celebration" desc="What are we celebrating?" />
            <label>
              Event type
              <select value={data.event_type} onChange={e => update("event_type", e.target.value)}>
                <option>Wedding</option>
                <option>Engagement</option>
                <option>Save the Date</option>
                <option>Anniversary</option>
              </select>
            </label>
            <div className="field-grid">
              <label>
                First name
                <input value={data.partner_one} onChange={e => update("partner_one", e.target.value)} placeholder="e.g. Olivia" required />
              </label>
              <label>
                Second name
                <input value={data.partner_two} onChange={e => update("partner_two", e.target.value)} placeholder="e.g. James" required />
              </label>
            </div>
          </section>

          <section className="form-section">
            <SectionTitle n="02" title="Main event" desc="Your ceremony details and directions." />
            <div className="field-grid">
              <label>Date<input type="date" value={data.event_date} onChange={e => update("event_date", e.target.value)} /></label>
              <label>Time<input type="time" value={data.event_time} onChange={e => update("event_time", e.target.value)} /></label>
            </div>
            <label>Church / venue<input value={data.venue} onChange={e => update("venue", e.target.value)} placeholder="Church or venue name" /></label>
            <label>City / address<input value={data.city} onChange={e => update("city", e.target.value)} placeholder="City, country" /></label>
            <label>Google Maps link (optional)<input type="url" value={data.venue_map_url} onChange={e => update("venue_map_url", e.target.value)} placeholder="Paste the Google Maps share link" /></label>
            <label>A note to your guests<textarea rows="3" value={data.message} onChange={e => update("message", e.target.value)} /></label>
          </section>

          <section className="form-section">
            <SectionTitle n="03" title="More celebrations" desc="Add a reception, engagement or another function." />
            {(data.events || []).map((ev, i) => (
              <div className="event-editor" key={ev.id}>
                <div className="event-editor-head">
                  <b>Additional event {i + 1}</b>
                  <button type="button" onClick={() => update("events", data.events.filter(x => x.id !== ev.id))}>Remove</button>
                </div>
                <label>Event name<input value={ev.name} onChange={e => changeEvent(ev.id, "name", e.target.value)} placeholder="Wedding reception" /></label>
                <div className="field-grid">
                  <label>Date<input type="date" value={ev.date} onChange={e => changeEvent(ev.id, "date", e.target.value)} /></label>
                  <label>Time<input type="time" value={ev.time} onChange={e => changeEvent(ev.id, "time", e.target.value)} /></label>
                </div>
                <label>Venue<input value={ev.venue} onChange={e => changeEvent(ev.id, "venue", e.target.value)} /></label>
                <label>City / address<input value={ev.city} onChange={e => changeEvent(ev.id, "city", e.target.value)} /></label>
                <label>Google Maps link<input type="url" value={ev.map_url} onChange={e => changeEvent(ev.id, "map_url", e.target.value)} placeholder="Paste this event's map link" /></label>
              </div>
            ))}
            <button type="button" className="add-event-btn" onClick={addEvent}>
              <PartyPopper size={16} /> Add another event
            </button>
          </section>

          <section className="form-section">
            <SectionTitle n="04" title="Family & personal touches" desc="Introduce the families and add your own words." />
            <div className="field-grid">
              <label>Bride's parents' names<input value={data.bride_parents} onChange={e => update("bride_parents", e.target.value)} placeholder="Optional" /></label>
              <label>Groom's parents' names<input value={data.groom_parents} onChange={e => update("groom_parents", e.target.value)} placeholder="Optional" /></label>
            </div>
            <label>Family message / acknowledgements<textarea rows="2" value={data.family_note} onChange={e => update("family_note", e.target.value)} placeholder="With the blessings of our families…" /></label>
            <label>Our love story<textarea rows="4" value={data.love_story} onChange={e => update("love_story", e.target.value)} placeholder="How did your story begin?" /></label>
            <label>Extra section heading<input value={data.extra_title} onChange={e => update("extra_title", e.target.value)} placeholder="e.g. A note from our hearts" /></label>
            <label>Extra message<textarea rows="3" value={data.extra_message} onChange={e => update("extra_message", e.target.value)} placeholder="Add anything special for your guests…" /></label>
          </section>

          <section className="form-section">
            <SectionTitle n="05" title="Your photographs" desc="Add up to ten memories to make the page feel alive." />
            <div className="field-grid">
              <ImageField label="Bride / first partner photo" value={data.bride_photo} onChange={v => update("bride_photo", v)} />
              <ImageField label="Groom / second partner photo" value={data.groom_photo} onChange={v => update("groom_photo", v)} />
            </div>
            <ImageField label="Main couple photograph" value={data.couple_photo} onChange={v => update("couple_photo", v)} />

            <label className="upload-field">
              <span><ImagePlus size={15} /> Add gallery photos ({(data.gallery || []).length}/10)</span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={(data.gallery || []).length >= 10}
                onChange={e => {
                  Array.from(e.target.files || [])
                    .slice(0, 10 - (data.gallery || []).length)
                    .forEach(addGallery);
                  e.target.value = "";
                }}
              />
            </label>

            {(data.gallery || []).length > 0 && (
              <div className="gallery-edit-grid">
                {data.gallery.map((src, i) => (
                  <div className="gallery-edit-item" key={i}>
                    <img src={src} alt={`Gallery ${i + 1}`} />
                    <button type="button" onClick={() => update("gallery", data.gallery.filter((_, j) => j !== i))}>×</button>
                  </div>
                ))}
              </div>
            )}

            <label>
              Photo arrangement
              <select value={data.photo_layout} onChange={e => update("photo_layout", e.target.value)}>
                <option value="couple">Rounded portrait</option>
                <option value="separate">Editorial frames</option>
              </select>
            </label>

            <label>
              How should your gallery appear to guests?
              <select value={data.gallery_display || "slideshow"} onChange={e => update("gallery_display", e.target.value)}>
                <option value="slideshow">Top slideshow with thumbnails</option>
                <option value="collage">Photo collage background</option>
                <option value="falling">Falling photo animation</option>
              </select>
              <small className="field-help">Choose one display style for the photographs on your invitation website.</small>
            </label>
          </section>

          <section className="form-section">
            <SectionTitle n="06" title="Design studio" desc="Choose the mood, typography and text colour." />
            <div className="theme-grid">
              {themes.map(t => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => {
                    setActiveTheme(t.id);
                    update("background_mode", "theme");
                  }}
                  className={`theme-option ${activeTheme === t.id && data.background_mode === "theme" ? "selected" : ""}`}
                  style={{ "--swatch": t.bg, "--accent": t.accent }}
                >
                  <span className="theme-swatch">
                    {activeTheme === t.id && data.background_mode === "theme" ? <Check size={16} /> : t.ornament}
                  </span>
                  <b>{t.name}</b>
                  <small>{t.category}</small>
                </button>
              ))}
            </div>

            <label>
              Background style
              <select value={data.background_mode} onChange={e => update("background_mode", e.target.value)}>
                <option value="theme">Selected theme</option>
                <option value="custom">Upload my own background</option>
                <option value="color">Choose a solid colour</option>
              </select>
            </label>

            {data.background_mode === "custom" && (
              <>
                <ImageField label="Upload background image" value={data.custom_background} onChange={v => update("custom_background", v)} />
                <label>
                  Background overlay: {data.overlay}%
                  <input type="range" min="0" max="80" value={data.overlay} onChange={e => update("overlay", Number(e.target.value))} />
                </label>
              </>
            )}

            {data.background_mode === "color" && (
              <label>Background colour<input type="color" value={data.background_color} onChange={e => update("background_color", e.target.value)} /></label>
            )}

            <div className="field-grid">
              <label>
                Font family
                <select value={data.font_family} onChange={e => update("font_family", e.target.value)}>
                  {fontChoices.map(f => <option key={f}>{f}</option>)}
                </select>
              </label>
              <label>Font colour<input type="color" value={data.font_color || theme.ink} onChange={e => update("font_color", e.target.value)} /></label>
            </div>

            <label>Background music link (optional)<input type="url" value={data.music_url} onChange={e => update("music_url", e.target.value)} placeholder="Link to an audio file" /></label>
          </section>

          <section className="form-section">
            <SectionTitle n="07" title="Guest responses" desc="Let guests tell you whether they can attend." />
            <label className="toggle-line">
              <input type="checkbox" checked={data.show_rsvp} onChange={e => update("show_rsvp", e.target.checked)} />
              Enable RSVP on my invitation
            </label>
            {data.show_rsvp && (
              <label>RSVP deadline<input type="date" value={data.rsvp_deadline} onChange={e => update("rsvp_deadline", e.target.value)} /></label>
            )}
          </section>

          <button className="primary-btn publish-btn" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save and open invitation"} <ArrowRight size={17} />
          </button>

          {status && <p className="form-status" role="alert">{status}</p>}

          <p className="privacy-note">
            Your invitation is saved when publishing succeeds.
          </p>
        </form>

        <aside className="preview-panel">
          <div className="preview-heading">
            <span>LIVE PREVIEW</span>
            <span className="live-dot">● LIVE</span>
          </div>
          <InvitationPreview data={data} theme={theme} />
          <p className="preview-hint">Your invitation updates as you edit.</p>
        </aside>
      </div>
    </main>
  );
}

function PublicInvitation() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rsvpStatus, setRsvpStatus] = useState("");
  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState("Yes, I will attend");
  const [guestCount, setGuestCount] = useState("1");
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    let alive = true;

    async function load() {
      if (isSupabaseConfigured && supabase) {
        const { data: row, error } = await supabase
          .from("invitations")
          .select("id,slug,content")
          .eq("slug", slug)
          .eq("published", true)
          .maybeSingle();

        if (error) throw error;

        if (alive) {
          setData(
            row
              ? { ...(row.content || {}), slug: row.slug, invitation_id: row.id }
              : null
          );
        }
      } else {
        const all = JSON.parse(
          localStorage.getItem("everafter-invitations") || "{}"
        );

        if (alive) setData(all[slug] || null);
      }

      if (alive) setLoading(false);
    }

    load().catch(err => {
      console.error("EverAfter invitation load error:", err);
      if (alive) {
        setData(null);
        setLoading(false);
      }
    });

    return () => {
      alive = false;
    };
  }, [slug]);

  const photos = data
    ? [
        data.couple_photo,
        data.bride_photo,
        data.groom_photo,
        ...(data.gallery || [])
      ].filter(Boolean).slice(0, 10)
    : [];

  useEffect(() => {
    if (photos.length < 2) return;

    const id = setInterval(
      () => setSlide(s => (s + 1) % photos.length),
      3500
    );

    return () => clearInterval(id);
  }, [photos.length]);

  if (loading) {
    return <div className="loading">Opening your invitation…</div>;
  }

  if (!data) {
    return (
      <div className="not-found">
        <h1>This invitation hasn't arrived yet.</h1>
        <Link to="/">Back to EverAfter</Link>
      </div>
    );
  }

  const theme = themes.find(t => t.id === data.theme_id) || themes[0];
  const font = data.font_family || theme.font;

  return (
    <main className="public-page" style={{ background: theme.bg, fontFamily: font }}>
      <div className="public-top">
        <Link to="/" className="brand">everafter<span>✦</span></Link>
      </div>

      <section className="welcome-banner">
        <p className="eyebrow">A CELEBRATION OF LOVE</p>
        <h1>{data.partner_one} <i>&</i> {data.partner_two}</h1>
        <p>We can't wait to celebrate with you.</p>
        <a href="#celebration" className="scroll-cue">Explore our invitation ↓</a>
      </section>

      {photos.length > 0 && (data.gallery_display || "slideshow") === "slideshow" && (
        <section className="moving-gallery" aria-label="Wedding photo slideshow">
          <div className="moving-gallery-main">
            <img key={slide} src={photos[slide]} alt="A special memory" />
            <span>
              {String(slide + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
            </span>
          </div>
          <div className="moving-gallery-thumbs">
            {photos.map((src, i) => (
              <button
                type="button"
                className={slide === i ? "active" : ""}
                key={i}
                onClick={() => setSlide(i)}
              >
                <img src={src} alt={`Memory ${i + 1}`} />
              </button>
            ))}
          </div>
        </section>
      )}

      {photos.length > 0 && data.gallery_display === "collage" && (
        <section className="photo-collage-section" aria-label="Wedding photo collage">
          <div className="photo-collage-grid">
            {photos.map((src, i) => (
              <div className={`collage-photo collage-photo-${i % 6}`} key={i}>
                <img src={src} alt={`Wedding memory ${i + 1}`} />
              </div>
            ))}
            <div className="collage-caption">
              <span>OUR</span>
              <strong>Beautiful<br />Memories</strong>
              <i>♥</i>
            </div>
          </div>
        </section>
      )}

      {photos.length > 0 && data.gallery_display === "falling" && (
        <section className="falling-gallery" aria-label="Falling wedding photographs">
          <div className="falling-gallery-heading">
            <span>THE MOMENTS</span>
            <h2>That brought us here</h2>
            <p>A few memories from our journey</p>
          </div>
          <div className="falling-photo-stage">
            {photos.map((src, i) => (
              <div
                className={`falling-photo falling-photo-${i % 5}`}
                key={i}
                style={{
                  left: `${Math.min(88, 2 + i * 9.3)}%`,
                  "--photo-index": i,
                  "--fall-duration": `${10 + (i % 5) * 2}s`,
                  "--fall-delay": `-${(i % 7) * 1.7}s`
                }}
              >
                <img src={src} alt={`Wedding memory ${i + 1}`} />
              </div>
            ))}
          </div>
        </section>
      )}

      <div id="celebration">
        <InvitationPreview data={data} theme={theme} />
      </div>

      {(data.bride_parents || data.groom_parents || data.family_note) && (
        <section className="public-story family-section">
          <p className="eyebrow">WITH THE BLESSINGS OF OUR FAMILIES</p>
          <h2>Our families</h2>
          <div className="family-names">
            {data.bride_parents && (
              <p><b>Bride's family</b><br />{data.bride_parents}</p>
            )}
            {data.groom_parents && (
              <p><b>Groom's family</b><br />{data.groom_parents}</p>
            )}
          </div>
          {data.family_note && <p>{data.family_note}</p>}
        </section>
      )}

      {data.music_url && (
        <div className="music-player">
          <Music2 size={16} />
          <span>Our celebration soundtrack</span>
          <audio controls preload="none" src={data.music_url}>
            Your browser does not support audio.
          </audio>
        </div>
      )}

      {data.love_story && (
        <section className="public-story">
          <p className="eyebrow">A LITTLE ABOUT US</p>
          <h2>Our story</h2>
          <p>{data.love_story}</p>
        </section>
      )}

      {data.extra_title && (
        <section className="public-story">
          <p className="eyebrow">A PERSONAL NOTE</p>
          <h2>{data.extra_title}</h2>
          <p>{data.extra_message}</p>
        </section>
      )}

      <section className="public-events">
        <p className="eyebrow">SAVE THE DATE</p>
        <h2>The celebrations</h2>

        <article className="event-card">
          <div className="event-icon"><Church /></div>
          <div>
            <h3>{data.event_type || "Wedding ceremony"}</h3>
            <p><CalendarDays size={14} />{data.event_date || "Date to be announced"}</p>
            <p><Clock size={14} />{data.event_time || "Time to be announced"}</p>
            <p><MapPin size={14} />{[data.venue, data.city].filter(Boolean).join(", ") || "Venue to be announced"}</p>
            {data.venue && (
              <a
                href={mapsUrl(data.venue_map_url, data.venue, data.city)}
                target="_blank"
                rel="noreferrer"
                className="secondary-btn"
              >
                <MapPin size={15} /> Get directions
              </a>
            )}
          </div>
        </article>

        {(data.events || []).map((ev, i) => (
          <article className="event-card" key={ev.id || i}>
            <div className="event-icon"><PartyPopper /></div>
            <div>
              <h3>{ev.name || "Additional celebration"}</h3>
              <p><CalendarDays size={14} />{ev.date || "Date to be announced"}</p>
              <p><Clock size={14} />{ev.time || "Time to be announced"}</p>
              <p><MapPin size={14} />{[ev.venue, ev.city].filter(Boolean).join(", ") || "Venue to be announced"}</p>
              {ev.venue && (
                <a
                  href={mapsUrl(ev.map_url, ev.venue, ev.city)}
                  target="_blank"
                  rel="noreferrer"
                  className="secondary-btn"
                >
                  <MapPin size={15} /> Get directions
                </a>
              )}
            </div>
          </article>
        ))}
      </section>

      <div className="public-actions">
        <p>We would be delighted to celebrate with you.</p>
        <a
          className="secondary-btn"
          href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${data.event_type}: ${data.partner_one} & ${data.partner_two}`)}&dates=${data.event_date ? data.event_date.replaceAll("-", "") : ""}/${data.event_date ? data.event_date.replaceAll("-", "") : ""}`}
          target="_blank"
          rel="noreferrer"
        >
          <CalendarDays size={16} /> Add to calendar
        </a>
        <button
          className="primary-btn"
          onClick={() => navigator.clipboard?.writeText(window.location.href)}
        >
          Copy invitation link
        </button>
      </div>

      {data.show_rsvp && (
        <form
          className="rsvp-card"
          onSubmit={async e => {
            e.preventDefault();

            try {
              if (isSupabaseConfigured && supabase) {
                if (!data.invitation_id) {
                  throw new Error("This invitation could not be identified. Please refresh and try again.");
                }

                const { error } = await supabase.from("rsvps").insert({
                  invitation_id: data.invitation_id,
                  guest_name: guestName,
                  attending: attendance.startsWith("Yes"),
                  guest_count: Number(guestCount)
                });

                if (error) throw error;
              } else {
                const key = `everafter-rsvps-${slug}`;
                const rows = JSON.parse(localStorage.getItem(key) || "[]");

                rows.push({
                  name: guestName,
                  attendance,
                  guest_count: guestCount,
                  submitted_at: new Date().toISOString()
                });

                localStorage.setItem(key, JSON.stringify(rows));
              }

              setRsvpStatus("Thank you! Your response has been received.");
              setGuestName("");

            } catch (err) {
              console.error("EverAfter RSVP error:", err);
              setRsvpStatus(err.message || "We couldn't save your response. Please try again.");
            }
          }}
        >
          <p className="eyebrow">KINDLY REPLY</p>
          <h2>Will you join us?</h2>

          {data.rsvp_deadline && (
            <p className="rsvp-deadline">
              Please reply by {new Date(`${data.rsvp_deadline}T12:00:00`).toLocaleDateString()}
            </p>
          )}

          <label>
            Your name
            <input value={guestName} onChange={e => setGuestName(e.target.value)} required />
          </label>

          <label>
            Your response
            <select value={attendance} onChange={e => setAttendance(e.target.value)}>
              <option>Yes, I will attend</option>
              <option>Sorry, I cannot attend</option>
            </select>
          </label>

          <label>
            Number of guests
            <input type="number" min="1" max="10" value={guestCount} onChange={e => setGuestCount(e.target.value)} />
          </label>

          <button className="primary-btn" type="submit">Send RSVP</button>
          {rsvpStatus && <p className="rsvp-status">{rsvpStatus}</p>}
        </form>
      )}

      <footer>everafter ✦ <span>Made for your once-upon-a-time.</span></footer>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/create" element={<Builder />} />
      <Route path="/invite/:slug" element={<PublicInvitation />} />
    </Routes>
  );
}
