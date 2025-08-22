
import React, { useEffect, useRef, useState } from "react";

/** ------------------------------
 * Questions
 * ------------------------------ */
const questions = [
  "Are all patch panels and terminations clearly labeled?",
  "Are all network cable runs Category 5e or greater?",
  "Is the appliance clearly labeled with the Device Name and IP on the front panel?",
  "Are cables neat and tidy?",
  "Is the MDF or IDF temperature controlled?",
  "Is the location free from trash and e-waste?",
  "Are the UPSs free of errors?",
  "Are there temperature probes connected?",
  "Is/Are the UPS(s) connectable?",
  "Is the power outlet undamaged?",
  "Are the LAN ports on the critical devices undamaged?",
  "Is the Patch Panel free from damage?",
  "Is the firewall licensing current?",
  "Are there visual indicators of errors on the front of the firewall?",
  "Are the MDF/IDF areas free from rain, fire or other environmental issues?",
  "Is access to the MDF restricted?",
  "Is the Network Switch(es) clearly labeled with the Device Name and IP on the front panel?",
  "Is wireless hardware sufficient, free of defects and working correctly?",
  "Are all onsite printers working?",
  "Are all keyboards and mice working?",
];

/** ------------------------------
 * Utils
 * ------------------------------ */
function sanitizeForFilename(s) {
  return (s || "")
    .replace(/[^a-z0-9\-_.]+/gi, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function debounce(fn, delay) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

/** ------------------------------
 * Simple IndexedDB helpers (photos)
 * ------------------------------ */
const DB_NAME = "ve-checklist";
const STORE = "photos";

function idbOpen() {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbGet(key) {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbDel(key) {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** ------------------------------
 * Themes
 * ------------------------------ */
const THEMES = ["light", "dark", "high-contrast"];

function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem("ve_theme") || "light");
  useEffect(() => {
    localStorage.setItem("ve_theme", theme);
  }, [theme]);
  return [theme, setTheme];
}

function themed(theme, slot) {
  const map = {
    outer: {
      light: "min-h-screen bg-gray-100",
      dark: "min-h-screen bg-gray-900",
      "high-contrast": "min-h-screen bg-black",
    },
    card: {
      light: "max-w-4xl mx-auto bg-white shadow rounded-2xl p-6",
      dark: "max-w-4xl mx-auto bg-gray-800 shadow rounded-2xl p-6",
      "high-contrast": "max-w-4xl mx-auto bg-black border-2 border-yellow-400 rounded-2xl p-6",
    },
    text: {
      light: "text-gray-900",
      dark: "text-gray-100",
      "high-contrast": "text-white",
    },
    muted: {
      light: "text-gray-500",
      dark: "text-gray-400",
      "high-contrast": "text-gray-300",
    },
    input: {
      light: "border rounded px-2 py-2 w-full",
      dark: "border border-gray-600 rounded px-2 py-2 w-full bg-gray-700 text-gray-100",
      "high-contrast": "border-2 border-yellow-400 rounded px-2 py-2 w-full bg-black text-white",
    },
    select: {
      light: "border rounded px-2 py-1 text-sm sm:w-1/4",
      dark: "border border-gray-600 rounded px-2 py-1 text-sm sm:w-1/4 bg-gray-700 text-gray-100",
      "high-contrast": "border-2 border-yellow-400 rounded px-2 py-1 text-sm sm:w-1/4 bg-black text-white",
    },
    qbox: {
      light: "border rounded-xl p-4",
      dark: "border border-gray-700 rounded-xl p-4",
      "high-contrast": "border-2 border-yellow-400 rounded-xl p-4",
    },
    btnPrimary: {
      light: "bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700",
      dark: "bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700",
      "high-contrast": "bg-yellow-400 text-black px-6 py-2 rounded hover:bg-yellow-300 font-bold",
    },
    btnSecondary: {
      light: "border rounded px-3 py-1 text-sm hover:bg-gray-50",
      dark: "border border-gray-600 rounded px-3 py-1 text-sm hover:bg-gray-700 text-gray-100",
      "high-contrast": "border-2 border-yellow-400 rounded px-3 py-1 text-sm hover:bg-yellow-900/20 text-white",
    },
    thumb: {
      light: "border rounded-lg p-2",
      dark: "border border-gray-600 rounded-lg p-2",
      "high-contrast": "border-2 border-yellow-400 rounded-lg p-2",
    },
    inputNote: {
      light: "mt-3 w-full border rounded px-2 py-1 text-sm",
      dark: "mt-3 w-full border border-gray-600 rounded px-2 py-1 text-sm bg-gray-700 text-gray-100",
      "high-contrast": "mt-3 w-full border-2 border-yellow-400 rounded px-2 py-1 text-sm bg-black text-white",
    },
  };
  return map[slot][theme];
}

/** ------------------------------
 * App
 * ------------------------------ */
export default function App() {
  // Theme
  const [theme, setTheme] = useTheme();

  // Header fields
  const [siteName, setSiteName] = useState("");
  const [date, setDate] = useState(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  });
  const [technician, setTechnician] = useState("");

  // Per-question state
  const [answers, setAnswers] = useState({}); // i -> true/false/""
  const [notes, setNotes] = useState({}); // i -> string
  const [photos, setPhotos] = useState({}); // i -> [{ name, dataUrl }]

  // Refs to hidden inputs
  const cameraInputsRef = useRef({});
  const fileInputsRef = useRef({});

  /** ---------- Persistence ---------- */
  const STORAGE_KEY = "ve_checklist_draft_v1";

  const serializeDraft = async () => {
    // photos are stored in IDB, but also return the current state for immediate use
    return {
      siteName,
      date,
      technician,
      answers,
      notes,
    };
  };

  const saveDraft = async () => {
    const draft = await serializeDraft();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    // store photos blob (single key)
    await idbSet("photos", photos);
  };

  const debouncedSave = useRef(debounce(saveDraft, 600)).current;

  const loadDraft = async () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setSiteName(parsed.siteName || "");
        setDate(parsed.date || "");
        setTechnician(parsed.technician || "");
        setAnswers(parsed.answers || {});
        setNotes(parsed.notes || {});
      }
      const ph = await idbGet("photos");
      if (ph) setPhotos(ph);
    } catch (e) {
      console.warn("Failed to load draft:", e);
    }
  };

  const clearDraft = async () => {
    localStorage.removeItem(STORAGE_KEY);
    await idbDel("photos");
    setAnswers({});
    setNotes({});
    setPhotos({});
    setSiteName("");
    setTechnician("");
  };

  useEffect(() => {
    loadDraft();
    const beforeUnload = (e) => {
      // if any data exists, warn on close
      const hasData =
        siteName || technician || Object.keys(answers).length || Object.keys(notes).length || Object.keys(photos).length;
      if (hasData) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save on changes
  useEffect(() => {
    debouncedSave();
  }, [siteName, date, technician, answers, notes, photos]); // eslint-disable-line

  /** ---------- Handlers ---------- */
  const handleAnswer = (i, v) => setAnswers((prev) => ({ ...prev, [i]: v }));
  const handleNote = (i, v) => setNotes((prev) => ({ ...prev, [i]: v }));

  const onFilesSelected = (i, fileList) => {
    const arr = Array.from(fileList || []);
    if (arr.length === 0) return;

    setPhotos((prev) => {
      const existing = prev[i] || [];
      let count = existing.length;
      const next = [...existing];
      for (const f of arr) {
        if (!f.type.startsWith("image/")) continue;
        count += 1;
        const ext = (f.name.split(".").pop() || "jpg").toLowerCase().slice(0, 5);
        const safeExt = /^[a-z0-9]+$/i.test(ext) ? ext : "jpg";
        const name =
          `question-${i + 1}` + (arr.length > 1 || existing.length ? `-${count}` : "") + `.${safeExt}`;
        const reader = new FileReader();
        reader.onload = (e) => {
          setPhotos((cur) => {
            const list = cur[i] ? [...cur[i]] : [];
            list.push({ name, dataUrl: e.target.result });
            return { ...cur, [i]: list };
          });
        };
        reader.readAsDataURL(f);
      }
      return prev;
    });
  };

  const removePhoto = (i, idx) => {
    setPhotos((prev) => {
      const list = (prev[i] || []).slice();
      list.splice(idx, 1);
      return { ...prev, [i]: list };
    });
  };

  /** ---------- Export ZIP ---------- */
  const exportZip = async () => {
    const JSZip = window.JSZip;
    if (!JSZip) {
      alert("JSZip failed to load. Check your internet connection.");
      return;
    }
    const zip = new JSZip();

    // CSV
    const header = ["Question #", "Question", "Answer", "Note", "Image Files"];
    const rows = [];
    questions.forEach((q, i) => {
      const ans = answers[i] === true ? "Yes" : answers[i] === false ? "No" : "";
      const note = notes[i] || "";
      const imgs = (photos[i] || []).map((p) => p.name).join("; ");
      rows.push([`${i + 1}`, `"${q.replace(/"/g, '""')}"`, ans, `"${note.replace(/"/g, '""')}"`, `"${imgs.replace(/"/g, '""')}"`]);
    });

    const metaTop = [
      ["Site Name", siteName],
      ["Date", date],
      ["Technician", technician],
      []
    ]
      .map((r) => r.map((x) => (typeof x === "string" ? `"${x.replace(/"/g, '""')}"` : x)).join(","))
      .join("\r\n");

    const csvBody = [header.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const csvContent = metaTop + "\r\n" + csvBody + "\r\n";

    const safeSite = sanitizeForFilename(siteName || "site");
    const safeTech = sanitizeForFilename(technician || "tech");
    const safeDate = sanitizeForFilename(date || "date");
    const baseName = `VE_Checklist_${safeSite}_${safeDate}_${safeTech}`;

    zip.file(baseName + ".csv", csvContent);

    // Images
    const dataUrlToUint8 = (dataUrl) => {
      const base64 = dataUrl.split(",")[1];
      const binary = atob(base64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
      return bytes;
    };

    Object.entries(photos).forEach(([qi, list]) => {
      const qFolder = zip.folder(`question-${Number(qi) + 1}`);
      (list || []).forEach((p) => {
        const bytes = dataUrlToUint8(p.dataUrl);
        qFolder.file(p.name, bytes);
      });
    });

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = baseName + ".zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  /** ---------- Render ---------- */
  return (
    <div className={themed(theme, "outer")}>
      <div className={themed(theme, "card")}>
        <h1 className={"text-2xl font-bold text-center mb-6 " + themed(theme, "text")}>
          Valley Expetec Technical Alignment Dept
        </h1>

        {/* Top controls */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <input
            type="text"
            className={themed(theme, "input")}
            placeholder="Site Name"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
          />
          <input
            type="date"
            className={themed(theme, "input")}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <input
            type="text"
            className={themed(theme, "input")}
            placeholder="Technician"
            value={technician}
            onChange={(e) => setTechnician(e.target.value)}
          />
          {/* Theme selector */}
          <select
            className={themed(theme, "select")}
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            title="Theme"
          >
            {THEMES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button className={themed(theme, "btnSecondary")} onClick={saveDraft}>
            Save draft
          </button>
          <button
            className={themed(theme, "btnSecondary")}
            onClick={() => {
              if (confirm("Clear the form and delete the saved draft?")) clearDraft();
            }}
          >
            Reset form
          </button>
        </div>

        {/* Questions */}
        <div className="space-y-5">
          {questions.map((q, i) => (
            <div key={i} className={themed(theme, "qbox") + " " + themed(theme, "text")}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-sm font-medium sm:w-3/4">{i + 1}. {q}</p>
                <select
                  className={themed(theme, "select")}
                  value={answers[i] === true ? "true" : answers[i] === false ? "false" : ""}
                  onChange={(e) => {
                    const v = e.target.value === "true" ? true : e.target.value === "false" ? false : "";
                    handleAnswer(i, v);
                  }}
                >
                  <option value="">— Select —</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>

              <input
                type="text"
                className={themed(theme, "inputNote")}
                placeholder="Note (optional)"
                value={notes[i] || ""}
                onChange={(e) => handleNote(i, e.target.value)}
                maxLength={50}
              />

              {/* Photo controls */}
              <div className="mt-3 flex flex-wrap gap-2 items-center">
                {/* Upload existing photo */}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  ref={(el) => (fileInputsRef.current[i] = el)}
                  onChange={(e) => onFilesSelected(i, e.target.files)}
                />
                <button
                  type="button"
                  className={themed(theme, "btnSecondary")}
                  onClick={() => fileInputsRef.current[i]?.click()}
                >
                  Upload photo(s)
                </button>

                {/* Take a new photo (opens camera on mobile via capture) */}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  ref={(el) => (cameraInputsRef.current[i] = el)}
                  onChange={(e) => onFilesSelected(i, e.target.files)}
                />
                <button
                  type="button"
                  className={themed(theme, "btnSecondary")}
                  onClick={() => cameraInputsRef.current[i]?.click()}
                >
                  Take photo
                </button>

                <span className={themed(theme, "muted") + " text-xs"}>
                  Images will be named like <code>question-{i + 1}.jpg</code>.
                </span>
              </div>

              {/* Thumbnails */}
              {photos[i] && photos[i].length > 0 && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {photos[i].map((p, idx) => (
                    <div key={idx} className={themed(theme, "thumb") + " flex flex-col items-center"}>
                      <img src={p.dataUrl} alt={p.name} className="w-24 h-24 object-cover rounded" />
                      <div className="text-[10px] mt-1 text-center break-all max-w-[7rem]">{p.name}</div>
                      <button
                        type="button"
                        className="mt-1 text-xs text-red-500 hover:underline"
                        onClick={() => removePhoto(i, idx)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-6">
          <button onClick={exportZip} className={themed(theme, "btnPrimary")}>
            Export .zip (CSV + photos)
          </button>
        </div>
      </div>
    </div>
  );
}
